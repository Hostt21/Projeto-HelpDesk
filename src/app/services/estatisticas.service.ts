import { Injectable } from "@angular/core";
import { BehaviorSubject, Observable } from "rxjs";
import { ChamadoService } from "./chamado.service";
import { TecnicoService } from "./tecnico.service";
import { ClienteService } from "./cliente.service";

@Injectable({
  providedIn: "root",
})
export class EstatisticasService {
  private estatisticasSubject = new BehaviorSubject<any>({
    totalChamados: 0,
    chamadosAbertos: 0,
    chamadosAndamento: 0,
    chamadosEncerrados: 0,
    totalTecnicos: 0,
    totalClientes: 0,
  });

  estatisticas$: Observable<any> = this.estatisticasSubject.asObservable();

  constructor(
    private chamadoService: ChamadoService,
    private tecnicoService: TecnicoService,
    private clienteService: ClienteService
  ) {}

  carregarEstatisticas(): void {
    // Carregar chamados
    this.chamadoService.findAll().subscribe({
      next: (chamados) => {
        const estatisticasAtuais = this.estatisticasSubject.value;
        this.estatisticasSubject.next({
          ...estatisticasAtuais,
          totalChamados: chamados.length,
          chamadosAbertos: chamados.filter((c: any) => c.status === 0).length,
          chamadosAndamento: chamados.filter((c: any) => c.status === 1).length,
          chamadosEncerrados: chamados.filter((c: any) => c.status === 2)
            .length,
        });
      },
      error: () => {
        // ErrorInterceptor já trata
      },
    });

    // Carregar técnicos
    this.tecnicoService.findAll().subscribe({
      next: (tecnicos) => {
        const estatisticasAtuais = this.estatisticasSubject.value;
        this.estatisticasSubject.next({
          ...estatisticasAtuais,
          totalTecnicos: tecnicos.length,
        });
      },
      error: () => {
        // ErrorInterceptor já trata
      },
    });

    // Carregar clientes
    this.clienteService.findAll().subscribe({
      next: (clientes) => {
        const estatisticasAtuais = this.estatisticasSubject.value;
        this.estatisticasSubject.next({
          ...estatisticasAtuais,
          totalClientes: clientes.length,
        });
      },
      error: () => {
        // ErrorInterceptor já trata
      },
    });
  }

  // Método para forçar atualização de outros componentes
  atualizarEstatisticas(): void {
    this.carregarEstatisticas();
  }
}
