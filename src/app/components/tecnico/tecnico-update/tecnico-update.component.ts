import { Component, OnInit } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { Tecnico } from "src/app/models/tecnico";
import { TecnicoService } from "src/app/services/tecnico.service";
import { Perfil } from "src/app/models/perfil-enums";
import { MatSnackBar } from "@angular/material/snack-bar";
import { EstatisticasService } from "src/app/services/estatisticas.service";

@Component({
  selector: "app-tecnico-update",
  templateUrl: "./tecnico-update.component.html",
  styleUrls: ["./tecnico-update.component.css"],
})
export class TecnicoUpdateComponent implements OnInit {
  tecnico: Tecnico = {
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
  senha = new FormControl(null, [Validators.minLength(3)]);
  perfis = new FormControl([], [Validators.required]);

  hidePassword: boolean = true;
  isLoading: boolean = false;
  senhaAlterada: boolean = false; // ← CONTROLA se a senha foi alterada

  Perfil = Perfil;
  opcoesPerfis = [
    { valor: Perfil.ADMIN, texto: "ADMIN" },
    { valor: Perfil.TECNICO, texto: "TÉCNICO" },
    { valor: Perfil.CLIENTE, texto: "CLIENTE" },
  ];

  constructor(
    private service: TecnicoService,
    private toast: ToastrService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private estatisticasService: EstatisticasService
  ) {}

  ngOnInit(): void {
    this.tecnico.id = this.route.snapshot.paramMap.get("id");
    this.findById();
  }

  findById(): void {
    this.isLoading = true;
    this.service.findById(this.tecnico.id).subscribe({
      next: (resposta) => {
        this.tecnico = resposta;
        // ← CONFIGURA os valores nos FormControls (SENHA NÃO É SETADA)
        this.nome.setValue(this.tecnico.nome);
        this.cpf.setValue(this.tecnico.cpf);
        this.email.setValue(this.tecnico.email);
        this.perfis.setValue(this.tecnico.perfis);
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  update(): void {
    // ← ATUALIZA o objeto tecnico com os valores dos FormControls
    this.tecnico.nome = this.nome.value;
    this.tecnico.cpf = this.cpf.value;
    this.tecnico.email = this.email.value;
    this.tecnico.perfis = [];
    this.tecnico.perfis = [...(this.perfis.value || [])];

    // ← LÓGICA PARA SENHA: só atualiza se o usuário preencheu o campo
    if (this.senhaAlterada && this.senha.value) {
      this.tecnico.senha = this.senha.value;
    }
    // Se não foi alterada, mantém a senha atual (não envia no update)

    this.isLoading = true;

    this.service.update(this.tecnico).subscribe({
      next: () => {
        this.snackBar.open("Técnico atualizado com sucesso!", "✓", {
          duration: 4000,
          horizontalPosition: "center",
          verticalPosition: "bottom",
          panelClass: ["success-snackbar", "custom-snackbar"],
        });

        this.estatisticasService.atualizarEstatisticas();
        this.router.navigate(["tecnicos"]);
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  // ← DETECTA quando o usuário digita na senha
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
      senhaValida &&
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
        this.router.navigate(["tecnicos"]);
      });
    } else {
      this.router.navigate(["tecnicos"]);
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
