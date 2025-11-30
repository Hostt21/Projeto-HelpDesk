import { Component, OnInit } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { Cliente } from "src/app/models/cliente";
import { ClienteService } from "src/app/services/cliente.service";
import { Perfil } from "src/app/models/perfil-enums";
import { MatSnackBar } from "@angular/material/snack-bar";
import { EstatisticasService } from "src/app/services/estatisticas.service";

@Component({
  selector: "app-cliente-update",
  templateUrl: "./cliente-update.component.html",
  styleUrls: ["./cliente-update.component.css"],
})
export class ClienteUpdateComponent implements OnInit {
  cliente: Cliente = {
    id: "",
    nome: "",
    cpf: "",
    email: "",
    senha: "",
    perfis: [],
    dataCriacao: "",
  };

  nome = new FormControl(null, [Validators.required, Validators.minLength(3)]);
  cpf = new FormControl(null, [
    Validators.required,
    Validators.minLength(11),
    Validators.maxLength(11),
  ]);
  email = new FormControl(null, [Validators.required, Validators.email]);
  // ← REMOVA Validators.required da senha e torne opcional
  senha = new FormControl(null, [Validators.minLength(3)]);
  perfis = new FormControl([], [Validators.required]);

  hidePassword: boolean = true;
  isLoading: boolean = false;
  senhaAlterada: boolean = false; // ← NOVA VARIÁVEL para controlar se a senha foi alterada

  Perfil = Perfil;
  opcoesPerfis = [
    { valor: Perfil.ADMIN, texto: "ADMIN" },
    { valor: Perfil.TECNICO, texto: "TÉCNICO" },
    { valor: Perfil.CLIENTE, texto: "CLIENTE" },
  ];

  constructor(
    private service: ClienteService,
    private toast: ToastrService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private estatisticasService: EstatisticasService
  ) {}

  ngOnInit(): void {
    this.cliente.id = this.route.snapshot.paramMap.get("id");
    this.findById();
  }

  findById(): void {
    this.isLoading = true;
    this.service.findById(this.cliente.id).subscribe({
      next: (resposta) => {
        this.cliente = resposta;
        // ← CONFIGURA os valores nos FormControls
        this.nome.setValue(this.cliente.nome);
        this.cpf.setValue(this.cliente.cpf);
        this.email.setValue(this.cliente.email);
        // ← NÃO SETA a senha (vem criptografada do backend)
        this.perfis.setValue(this.cliente.perfis);
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  update(): void {
    // ← ATUALIZA o objeto cliente com os valores dos FormControls
    this.cliente.nome = this.nome.value;
    this.cliente.cpf = this.cpf.value;
    this.cliente.email = this.email.value;
    this.cliente.perfis = [];
    this.cliente.perfis = [...(this.perfis.value || [])];

    // ← LÓGICA PARA SENHA: só atualiza se o usuário preencheu o campo
    if (this.senhaAlterada && this.senha.value) {
      this.cliente.senha = this.senha.value;
    }
    // Se não foi alterada, mantém a senha atual (não envia no update)

    this.isLoading = true;

    this.service.update(this.cliente).subscribe({
      next: () => {
        this.snackBar.open("Cliente atualizado com sucesso!", "✓", {
          duration: 4000,
          horizontalPosition: "center",
          verticalPosition: "bottom",
          panelClass: ["success-snackbar", "custom-snackbar"],
        });

        this.estatisticasService.atualizarEstatisticas();
        this.router.navigate(["clientes"]);
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  // ← NOVO MÉTODO: detecta quando o usuário digita na senha
  onSenhaChange(): void {
    this.senhaAlterada = true;
  }

  validaCampos(): boolean {
    // ← VALIDAÇÃO DA SENHA: só é inválida se foi preenchida mas é muito curta
    const senhaValida =
      !this.senhaAlterada ||
      (this.senha.value && this.senha.valid) ||
      !this.senha.value;

    return (
      this.nome.valid &&
      this.cpf.valid &&
      this.email.valid &&
      senhaValida && // ← USA a nova validação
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

  private isFormDirty(): boolean {
    return (
      this.nome.dirty ||
      this.cpf.dirty ||
      this.email.dirty ||
      this.senha.dirty ||
      this.perfis.dirty
    );
  }
}
