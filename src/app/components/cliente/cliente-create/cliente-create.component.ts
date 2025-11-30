import { Component, OnInit } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { Cliente } from "src/app/models/cliente";
import { ClienteService } from "src/app/services/cliente.service";
import { Perfil } from "src/app/models/perfil-enums";
import { MatSnackBar } from "@angular/material/snack-bar";
import { EstatisticasService } from "src/app/services/estatisticas.service";

@Component({
  selector: "app-cliente-create",
  templateUrl: "./cliente-create.component.html",
  styleUrls: ["./cliente-create.component.css"],
})
export class ClienteCreateComponent implements OnInit {
  cliente: Cliente = {
    id: "",
    nome: "",
    cpf: "",
    email: "",
    senha: "",
    perfis: [Perfil.CLIENTE] as number[],
    dataCriacao: "",
  };

  nome = new FormControl(null, [Validators.required, Validators.minLength(3)]);
  cpf = new FormControl(null, [
    Validators.required,
    Validators.minLength(11),
    Validators.maxLength(11),
  ]);
  email = new FormControl(null, [Validators.required, Validators.email]);
  senha = new FormControl(null, [Validators.required, Validators.minLength(3)]);
  perfis = new FormControl([Perfil.CLIENTE], [Validators.required]);

  hidePassword: boolean = true;
  isLoading: boolean = false;

  Perfil = Perfil;
  opcoesPerfis = [
    // ← NOVA LISTA DE OPÇÕES
    { valor: Perfil.ADMIN, texto: "ADMIN" },
    { valor: Perfil.TECNICO, texto: "TÉCNICO" },
    { valor: Perfil.CLIENTE, texto: "CLIENTE" },
  ];
  constructor(
    private service: ClienteService,
    private toast: ToastrService,
    private router: Router,
    private snackBar: MatSnackBar,
    private estatisticasService: EstatisticasService
  ) {}

  ngOnInit(): void {}

  create(): void {
    this.cliente.perfis = this.perfis.value || [Perfil.CLIENTE];
    this.isLoading = true;

    this.service.create(this.cliente).subscribe({
      next: () => {
        this.snackBar.open("Cliente cadastrado com sucesso!", "✓", {
          duration: 4000,
          horizontalPosition: "center",
          verticalPosition: "bottom",
          panelClass: ["success-snackbar", "custom-snackbar"],
        });
        this.estatisticasService.atualizarEstatisticas();
        this.router.navigate(["clientes"]);
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        if (error?.status === 400) {
          const message = error.error?.message || "";

          if (message.toLowerCase().includes("cpf")) {
            this.snackBar.open("CPF já cadastrado no sistema!", "Entendi", {
              duration: 6000,
              horizontalPosition: "right",
              verticalPosition: "bottom",
              panelClass: ["error-snackbar", "custom-snackbar"],
            });
          } else if (message.toLowerCase().includes("email")) {
            this.snackBar.open("E-mail já cadastrado no sistema!", "Entendi", {
              duration: 6000,
              horizontalPosition: "right",
              verticalPosition: "bottom",
              panelClass: ["error-snackbar", "custom-snackbar"],
            });
          } else {
            this.snackBar.open(message || "Registro duplicado!", "Entendi", {
              duration: 6000,
              horizontalPosition: "right",
              verticalPosition: "bottom",
              panelClass: ["error-snackbar", "custom-snackbar"],
            });
          }
        }
      },
    });
  }

  validaCampos(): boolean {
    return (
      this.nome.valid &&
      this.cpf.valid &&
      this.email.valid &&
      this.senha.valid &&
      this.perfis.valid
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
        this.router.navigate(["clientes"]);
      });
    } else {
      this.router.navigate(["clientes"]);
    }
  }

  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }

  isPerfilSelected(perfil: Perfil): boolean {
    return this.cliente.perfis.includes(perfil);
  }

  private isFormDirty(): boolean {
    return (
      this.nome.dirty || this.cpf.dirty || this.email.dirty || this.senha.dirty
    );
  }
}
