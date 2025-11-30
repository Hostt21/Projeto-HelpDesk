import { Component, OnInit } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { Router } from "@angular/router";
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
  selector: "app-chamado-create",
  templateUrl: "./chamado-create.component.html",
  styleUrls: ["./chamado-create.component.css"],
})
export class ChamadoCreateComponent implements OnInit {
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
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.findAllClientes();
    this.findAllTecnicos();
  }

  findAllClientes(): void {
    this.clienteService.findAll().subscribe({
      next: (resposta) => {
        this.clientes = resposta;
      },
      error: () => {},
    });
  }

  findAllTecnicos(): void {
    this.tecnicoService.findAll().subscribe({
      next: (resposta) => {
        this.tecnicos = resposta;
      },
      error: () => {},
    });
  }

  create(): void {
    this.isLoading = true;

    this.chamadoService.create(this.chamado).subscribe({
      next: () => {
        this.snackBar.open("Chamado criado com sucesso!", "✓", {
          duration: 4000,
          horizontalPosition: "right",
          verticalPosition: "bottom",
          panelClass: ["success-snackbar", "custom-snackbar"],
        });
        this.router.navigate(["chamados"]);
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
