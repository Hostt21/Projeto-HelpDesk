import { Component, OnInit, OnDestroy } from "@angular/core";
import { Router } from "@angular/router";
import { Subscription } from "rxjs";
import {
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem,
} from "@angular/cdk/drag-drop";

import { ChamadoService } from "src/app/services/chamado.service";
import { AuthService } from "src/app/services/auth.service";
import { Chamado } from "src/app/models/chamado";
import { Perfil } from "src/app/models/perfil-enums";

@Component({
  selector: "app-home",
  templateUrl: "./home.component.html",
  styleUrls: ["./home.component.css"],
})
export class HomeComponent implements OnInit, OnDestroy {
  // Arrays para o Kanban
  chamadosAbertos: Chamado[] = [];
  chamadosAndamento: Chamado[] = [];
  chamadosEncerrados: Chamado[] = [];

  // Filtros e estados
  filtrarApenasMeus: boolean = false;
  searchTerm: string = "";

  // Modal
  mostrarModal: boolean = false;
  modalTitulo: string = "";
  modalTipo: string = "";
  modalStatus: number = 0;

  // UI States
  dataAtual: Date = new Date();
  isLoading: boolean = true;
  errorLoading: boolean = false;

  // User Info
  usuarioLogado: any = null;
  isAdmin: boolean = false;
  isTecnico: boolean = false;
  isCliente: boolean = false;
  nomeUsuario: string = "Usuário";

  private subscriptions: Subscription = new Subscription();

  constructor(
    private chamadoService: ChamadoService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.carregarInformacoesUsuario();
    this.carregarChamadosKanban();
    this.iniciarAtualizacaoTempoReal();
  }

  private iniciarAtualizacaoTempoReal(): void {
    // Atualizar data a cada minuto
    setInterval(() => {
      this.dataAtual = new Date();
    }, 60000);

    // Escutar atualizações de chamados
    const chamadoSub = this.chamadoService.chamadoAtualizado$.subscribe(() => {
      this.recarregarKanban();
    });

    this.subscriptions.add(chamadoSub);
  }

  private carregarInformacoesUsuario(): void {
    try {
      this.usuarioLogado = this.authService.getUsuarioLogado();

      if (this.usuarioLogado) {
        this.nomeUsuario =
          this.usuarioLogado.nome || this.usuarioLogado.sub || "Usuário";

        const perfis = this.authService.getPerfis();
        if (Array.isArray(perfis)) {
          this.isAdmin = perfis.includes(Perfil.ADMIN);
          this.isTecnico = perfis.includes(Perfil.TECNICO);
          this.isCliente = perfis.includes(Perfil.CLIENTE);
        }
      }
    } catch (error) {
      console.warn("Erro ao carregar informações do usuário:", error);
    }
  }

  private carregarChamadosKanban(): void {
    this.isLoading = true;
    this.errorLoading = false;

    const chamadoSub = this.chamadoService.findAll().subscribe({
      next: (chamados) => {
        if (chamados && Array.isArray(chamados)) {
          this.organizarChamadosKanban(chamados);
        } else {
          console.warn("Nenhum chamado retornado ou formato inválido");
          this.limparArraysChamados();
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error("Erro ao carregar chamados:", error);
        this.errorLoading = true;
        this.isLoading = false;
        this.limparArraysChamados();
      },
    });

    this.subscriptions.add(chamadoSub);
  }

  private limparArraysChamados(): void {
    this.chamadosAbertos = [];
    this.chamadosAndamento = [];
    this.chamadosEncerrados = [];
  }

  private organizarChamadosKanban(chamados: Chamado[]): void {
    this.limparArraysChamados();

    // Aplicar filtros
    let chamadosFiltrados = this.aplicarFiltros(chamados);

    // Organizar por status
    chamadosFiltrados.forEach((chamado) => {
      if (chamado.status === undefined || chamado.status === null) {
        console.warn("Chamado sem status definido:", chamado);
        return;
      }

      switch (chamado.status) {
        case 0: // Aberto
          this.chamadosAbertos.push(chamado);
          break;
        case 1: // Em Andamento
          this.chamadosAndamento.push(chamado);
          break;
        case 2: // Encerrado
          this.chamadosEncerrados.push(chamado);
          break;
        default:
          console.warn(
            "Chamado com status desconhecido:",
            chamado.status,
            chamado
          );
      }
    });

    // Ordenar chamados
    this.ordenarChamados();
  }

  private aplicarFiltros(chamados: Chamado[]): Chamado[] {
    let filtrados = [...chamados];

    // Filtro "Apenas Meus"
    if (this.filtrarApenasMeus && this.usuarioLogado) {
      if (this.isTecnico) {
        filtrados = filtrados.filter(
          (c) => c.tecnico?.id === this.usuarioLogado.id
        );
      } else if (this.isCliente) {
        filtrados = filtrados.filter(
          (c) => c.cliente?.id === this.usuarioLogado.id
        );
      }
    }

    // Filtro de busca - AGORA COM descricao FUNCIONANDO
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      filtrados = filtrados.filter(
        (chamado) =>
          chamado.titulo?.toLowerCase().includes(term) ||
          this.getNomeCliente(chamado).toLowerCase().includes(term) ||
          this.getNomeTecnico(chamado).toLowerCase().includes(term) ||
          (chamado.observacoes &&
            chamado.observacoes.toLowerCase().includes(term))
      );
    }

    return filtrados;
  }

  private ordenarChamados(): void {
    const ordenarPorPrioridadeEData = (a: Chamado, b: Chamado) => {
      // Primeiro por prioridade (0 = alta, 1 = média, 2 = baixa)
      if (a.prioridade !== b.prioridade) {
        return a.prioridade - b.prioridade;
      }
      // Depois por data (mais recentes primeiro)
      try {
        const dataA = new Date(a.dataAbertura).getTime();
        const dataB = new Date(b.dataAbertura).getTime();
        return dataB - dataA;
      } catch {
        return 0;
      }
    };

    this.chamadosAbertos.sort(ordenarPorPrioridadeEData);
    this.chamadosAndamento.sort(ordenarPorPrioridadeEData);

    // Ordenar encerrados por data de fechamento
    this.chamadosEncerrados.sort((a, b) => {
      try {
        const dataA = new Date(a.dataFechamento || 0).getTime();
        const dataB = new Date(b.dataFechamento || 0).getTime();
        return dataB - dataA;
      } catch {
        return 0;
      }
    });
  }

  // Métodos auxiliares para nomes
  getNomeCliente(chamado: Chamado): string {
    if (!chamado) return "Cliente não informado";

    if (chamado.cliente && typeof chamado.cliente === "object") {
      return (
        chamado.cliente.nome || chamado.cliente.name || "Cliente não informado"
      );
    }
    if (chamado.nomeCliente) {
      return chamado.nomeCliente;
    }
    return "Cliente não informado";
  }

  getNomeTecnico(chamado: Chamado): string {
    if (!chamado) return "";

    if (chamado.tecnico && typeof chamado.tecnico === "object") {
      return chamado.tecnico.nome || chamado.tecnico.name || "";
    }
    if (chamado.nomeTecnico) {
      return chamado.nomeTecnico;
    }
    return "";
  }

  // Drag & Drop
  drop(event: CdkDragDrop<Chamado[]>, novoStatus: number): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    } else {
      const chamado: Chamado =
        event.previousContainer.data[event.previousIndex];

      if (!chamado || !chamado.id) {
        console.error("Chamado inválido para drag & drop");
        return;
      }

      const statusAnterior = chamado.status;

      // Atualizar status
      chamado.status = novoStatus;

      // Gerenciar data de fechamento
      if (novoStatus === 2 && !chamado.dataFechamento) {
        chamado.dataFechamento = new Date().toISOString();
      } else if (novoStatus !== 2 && chamado.dataFechamento) {
        chamado.dataFechamento = null;
      }

      // Atualizar no backend
      this.atualizarChamado(chamado, statusAnterior);

      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }
  }

  private atualizarChamado(chamado: Chamado, statusAnterior: number): void {
    const updateSub = this.chamadoService.update(chamado).subscribe({
      next: () => {
        console.log("Chamado atualizado com sucesso!");
        this.chamadoService.notificarAtualizacao();
      },
      error: (error) => {
        console.error("Erro ao atualizar chamado:", error);
        // Reverter status em caso de erro
        chamado.status = statusAnterior;
        this.recarregarKanban();
      },
    });

    this.subscriptions.add(updateSub);
  }

  // Filtros e Busca
  onSearchChange(term: string): void {
    this.searchTerm = term;
    this.recarregarKanban();
  }

  limparFiltros(): void {
    this.searchTerm = "";
    this.filtrarApenasMeus = false;
    this.recarregarKanban();
  }

  // Modal Functions
  abrirModalChamado(status?: number): void {
    this.modalTitulo = "Novo Chamado";
    this.modalTipo = "chamado";
    this.modalStatus = status ?? 0;
    this.mostrarModal = true;
  }

  abrirModalTecnico(): void {
    if (!this.isAdmin) return;

    this.modalTitulo = "Novo Técnico";
    this.modalTipo = "tecnico";
    this.mostrarModal = true;
  }

  abrirModalCliente(): void {
    if (!this.isAdmin) return;

    this.modalTitulo = "Novo Cliente";
    this.modalTipo = "cliente";
    this.mostrarModal = true;
  }

  fecharModal(): void {
    this.mostrarModal = false;
  }

  confirmarModal(): void {
    const rotas: { [key: string]: string } = {
      chamado: "/chamados/create",
      tecnico: "/tecnicos/create",
      cliente: "/clientes/create",
    };

    const rota = rotas[this.modalTipo];
    if (!rota) {
      console.error("Tipo de modal não reconhecido:", this.modalTipo);
      this.fecharModal();
      return;
    }

    const queryParams =
      this.modalTipo === "chamado" ? { status: this.modalStatus } : {};

    this.router.navigate([rota], { queryParams });
    this.fecharModal();
  }

  // Ações do Kanban
  recarregarKanban(): void {
    this.carregarChamadosKanban();
  }

  filtrarMeusChamados(): void {
    this.filtrarApenasMeus = !this.filtrarApenasMeus;
    this.recarregarKanban();
  }

  abrirDetalhesChamado(id: string | undefined): void {
    if (id) {
      this.router.navigate([`/chamados/${id}`]);
    } else {
      console.error("ID do chamado não definido");
    }
  }

  navegarPara(rota: string): void {
    this.router.navigate([rota]);
  }

  // Métodos Auxiliares
  getSaudacao(): string {
    const hora = new Date().getHours();
    if (hora < 12) return "Bom dia";
    if (hora < 18) return "Boa tarde";
    return "Boa noite";
  }

  getTextoPrioridade(prioridade: number): string {
    const prioridades: { [key: number]: string } = {
      0: "ALTA",
      1: "MÉDIA",
      2: "BAIXA",
    };
    return prioridades[prioridade] || "DESCONHECIDA";
  }

  getCorPrioridade(prioridade: number): string {
    const cores: { [key: number]: string } = {
      0: "#e74c3c", // Vermelho
      1: "#f39c12", // Laranja
      2: "#27ae60", // Verde
    };
    return cores[prioridade] || "#95a5a6";
  }

  formatarData(data: any): string {
    if (!data) return "-";
    try {
      return new Date(data).toLocaleDateString("pt-BR");
    } catch {
      return "Data inválida";
    }
  }

  calcularTempoDecorrido(dataAbertura: any): string {
    if (!dataAbertura) return "-";

    try {
      const data = new Date(dataAbertura);
      const agora = new Date();
      const diffMs = agora.getTime() - data.getTime();
      const diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffDias === 0) {
        const diffHoras = Math.floor(diffMs / (1000 * 60 * 60));
        if (diffHoras === 0) {
          const diffMinutos = Math.floor(diffMs / (1000 * 60));
          return `${diffMinutos} min`;
        }
        return `${diffHoras} h`;
      }
      if (diffDias === 1) return "1 dia";
      return `${diffDias} dias`;
    } catch {
      return "-";
    }
  }

  temTecnico(chamado: Chamado): boolean {
    return !!(chamado?.tecnico || chamado?.nomeTecnico);
  }

  getTotalChamados(): number {
    return (
      this.chamadosAbertos.length +
      this.chamadosAndamento.length +
      this.chamadosEncerrados.length
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
