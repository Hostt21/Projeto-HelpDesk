import { Component, OnInit } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { Tecnico } from "src/app/models/tecnico";
import { TecnicoService } from "src/app/services/tecnico.service";
import { Perfil } from "src/app/models/perfil-enums";
import { MatSnackBar } from "@angular/material/snack-bar";
import { EstatisticasService } from "src/app/services/estatisticas.service";

@Component({
  selector: "app-tecnico-create",
  templateUrl: "./tecnico-create.component.html",
  styleUrls: ["./tecnico-create.component.css"],
})
export class TecnicoCreateComponent implements OnInit {
  tecnico: Tecnico = {
    id: "",
    nome: "",
    cpf: "",
    email: "",
    senha: "",
    perfis: [Perfil.TECNICO] as number[],
    dataCriacao: "",
  };

  nome = new FormControl(null, [Validators.required, Validators.minLength(3)]);
  cpf = new FormControl(null, [
    Validators.required,
    Validators.minLength(11),
    Validators.maxLength(11),
  ]);
  email = new FormControl(null, [Validators.required, Validators.email]);
  senha = new FormControl(null, [Validators.required, Validators.minLength(3)]); // ← AQUI MANTÉM required
  perfis = new FormControl([Perfil.TECNICO], [Validators.required]);

  hidePassword: boolean = true;
  isLoading: boolean = false;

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
    private snackBar: MatSnackBar,
    private estatisticasService: EstatisticasService
  ) {}

  ngOnInit(): void {}

  create(): void {
    // ← GARANTE que os perfis do form control são passados para o tecnico
    this.tecnico.perfis = this.perfis.value || [Perfil.TECNICO];

    this.isLoading = true;

    this.service.create(this.tecnico).subscribe({
      next: () => {
        this.snackBar.open("Técnico cadastrado com sucesso!", "✓", {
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
    this.router.navigate(["tecnicos"]);
  }

  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }
}
