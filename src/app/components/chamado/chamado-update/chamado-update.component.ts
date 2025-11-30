import { Component, OnInit } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { Chamado } from "src/app/models/chamado";
import { Prioridade } from "src/app/models/prioridade-enums";
import { Status } from "src/app/models/status-enums";
import { ChamadoService } from "src/app/services/chamado.service";
import { ClienteService } from "src/app/services/cliente.service";
import { TecnicoService } from "src/app/services/tecnico.service";
import { Cliente } from "src/app/models/cliente";
import { Tecnico } from "src/app/models/tecnico";
import { MatSnackBar } from "@angular/material/snack-bar";

@Component({
  selector: "app-chamado-update",
  templateUrl: "./chamado-update.component.html",
  styleUrls: ["./chamado-update.component.css"],
})
export class ChamadoUpdateComponent implements OnInit {
  chamado: Chamado = {
    prioridade: Prioridade.MEDIA,
    status: Status.ABERTO,
    titulo: "",
    observacoes: "",
    tecnico: "",
    cliente: "",
    nomeCliente: "",
    nomeTecnico: "",
  };

  clientes: Cliente[] = [];
  tecnicos: Tecnico[] = [];
  isLoading: boolean = false;

  titulo = new FormControl(null, [
    Validators.required,
    Validators.minLength(3),
  ]);
  observacoes = new FormControl(null, [
    Validators.required,
    Validators.minLength(10),
  ]);
  prioridade = new FormControl(null, [Validators.required]);
  status = new FormControl(null, [Validators.required]);
  tecnico = new FormControl(null, [Validators.required]);
  cliente = new FormControl(null, [Validators.required]);

  // Para usar no template
  Prioridade = Prioridade;
  Status = Status;

  constructor(
    private chamadoService: ChamadoService,
    private clienteService: ClienteService,
    private tecnicoService: TecnicoService,
    private toast: ToastrService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.chamado.id = this.route.snapshot.paramMap.get("id");
    this.findById();
    this.findAllClientes();
    this.findAllTecnicos();
  }

  findById(): void {
    this.chamadoService.findById(this.chamado.id).subscribe(
      (resposta) => {
        this.chamado = resposta;
      },
      (ex) => {
        this.toast.error("Chamado não encontrado");
        this.router.navigate(["chamados"]);
      }
    );
  }

  findAllClientes(): void {
    this.clienteService.findAll().subscribe((resposta) => {
      this.clientes = resposta;
    });
  }

  findAllTecnicos(): void {
    this.tecnicoService.findAll().subscribe((resposta) => {
      this.tecnicos = resposta;
    });
  }

  update(): void {
    this.isLoading = true;

    this.chamadoService.update(this.chamado).subscribe({
      next: () => {
        this.snackBar.open("Chamado atualizado com sucesso!", "✓", {
          duration: 4000,
          horizontalPosition: "right",
          verticalPosition: "bottom",
          panelClass: ["success-snackbar", "custom-snackbar"],
        });
        this.router.navigate(["chamados"]);
        this.chamadoService.notificarAtualizacao();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  validaCampos(): boolean {
    return (
      this.titulo.valid &&
      this.observacoes.valid &&
      this.prioridade.valid &&
      this.status.valid &&
      this.tecnico.valid &&
      this.cliente.valid
    );
  }

  onCancel(): void {
    if (this.isFormDirty()) {
      const confirmacao = this.snackBar.open(
        "Você tem alterações não salvas. Deseja realmente cancelar?",
        "SIM",
        {
          duration: 10000,
          horizontalPosition: "center",
          verticalPosition: "top",
          panelClass: ["warning-snackbar", "custom-snackbar"],
        }
      );

      confirmacao.onAction().subscribe(() => {
        this.router.navigate(["chamados"]);
      });
    } else {
      this.router.navigate(["chamados"]);
    }
  }

  formatarData(data: string): string {
    if (!data) return "-";
    return new Date(data).toLocaleDateString("pt-BR");
  }

  private isFormDirty(): boolean {
    return (
      this.titulo.dirty ||
      this.observacoes.dirty ||
      this.prioridade.dirty ||
      this.status.dirty ||
      this.tecnico.dirty ||
      this.cliente.dirty
    );
  }
}
