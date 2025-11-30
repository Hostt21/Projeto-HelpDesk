import { Injectable } from "@angular/core";
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
} from "@angular/common/http";
import { Observable, throwError } from "rxjs";
import { catchError } from "rxjs/operators";
import { ToastrService } from "ngx-toastr";
import { AuthService } from "../services/auth.service";
import { Router } from "@angular/router";

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private toastr: ToastrService,
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    // Se for requisição de login, não trata erro aqui (deixa o componente tratar)
    if (request.url.includes("/login")) {
      return next.handle(request).pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(error);
        })
      );
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        let errorMessage = "Ocorreu um erro inesperado.";

        if (error.error instanceof ErrorEvent) {
          errorMessage = `Erro: ${error.error.message}`;
        } else {
          switch (error.status) {
            case 0:
              errorMessage = "Erro de conexão. Verifique sua internet.";
              break;
            case 400:
              if (error.error && error.error.errors) {
                this.handleValidationErrors(error.error.errors);
                return throwError(error);
              } else {
                errorMessage = error.error.message || "Requisição inválida.";
              }
              break;
            case 401:
              errorMessage = "Não autorizado. Faça login novamente.";
              this.authService.logout();
              this.router.navigate(["/login"]);
              break;
            case 403:
              errorMessage = "Acesso negado.";
              break;
            case 404:
              errorMessage = error.error.message || "Recurso não encontrado.";
              break;
            case 409:
              this.handleDuplicateError(error); // ← MUDEI PARA handleDuplicateError
              return throwError(error);
            case 422:
              errorMessage = error.error.message || "Erro de validação.";
              break;
            case 500:
              errorMessage =
                "Erro interno do servidor. Tente novamente mais tarde.";
              break;
            default:
              errorMessage =
                error.error?.message ||
                `Erro ${error.status}: ${error.message}`;
          }
        }

        if (
          error.status !== 400 &&
          error.status !== 409 &&
          error.status !== 422
        ) {
          this.toastr.error(errorMessage, "Erro!", {
            timeOut: 5000,
            closeButton: true,
            progressBar: true,
          });
        }

        return throwError(error);
      })
    );
  }

  private handleValidationErrors(validationErrors: any): void {
    Object.keys(validationErrors).forEach((key) => {
      const errors = validationErrors[key];
      if (Array.isArray(errors)) {
        errors.forEach((errorMessage: string) => {
          const fieldName = this.formatFieldName(key);
          this.toastr.warning(`${fieldName}: ${errorMessage}`, "Atenção!", {
            timeOut: 5000,
            closeButton: true,
            progressBar: true,
          });
        });
      }
    });
  }

  // ← NOVO MÉTODO PARA TRATAR ERROS DE DUPLICAÇÃO
  private handleDuplicateError(error: HttpErrorResponse): void {
    const message = error.error?.message || "Registro duplicado";

    // Verifica se é CPF ou Email duplicado
    if (message.toLowerCase().includes("cpf")) {
      this.toastr.warning(
        `
        <div class="custom-toast">
          <strong><i class="fas fa-id-card"></i> CPF Já Cadastrado</strong>
          <p>Este CPF já está em uso por outro ${this.getEntityType(error)}</p>
          <small>Verifique o número ou tente recuperar o cadastro existente</small>
        </div>
      `,
        "",
        {
          timeOut: 8000,
          closeButton: true,
          progressBar: true,
          enableHtml: true,
          toastClass: "custom-toast-container",
        }
      );
    } else if (message.toLowerCase().includes("email")) {
      this.toastr.warning(
        `
        <div class="custom-toast">
          <strong><i class="fas fa-envelope"></i> E-mail Já Cadastrado</strong>
          <p>Este e-mail já está em uso por outro ${this.getEntityType(
            error
          )}</p>
          <small>Verifique o e-mail ou tente recuperar a conta existente</small>
        </div>
      `,
        "",
        {
          timeOut: 8000,
          closeButton: true,
          progressBar: true,
          enableHtml: true,
          toastClass: "custom-toast-container",
        }
      );
    } else {
      // Mensagem genérica para outros tipos de conflito
      this.toastr.warning(message, "Conflito", {
        timeOut: 6000,
        closeButton: true,
        progressBar: true,
      });
    }
  }

  // ← MÉTODO PARA DETECTAR SE É TÉCNICO OU CLIENTE
  private getEntityType(error: HttpErrorResponse): string {
    const url = error.url || "";
    if (url.includes("/tecnicos")) return "técnico";
    if (url.includes("/clientes")) return "cliente";
    return "usuário";
  }

  private formatFieldName(fieldName: string): string {
    const fieldMap: { [key: string]: string } = {
      nome: "Nome",
      email: "E-mail",
      senha: "Senha",
      cpf: "CPF",
      telefone: "Telefone",
      perfis: "Perfis",
      prioridade: "Prioridade",
      status: "Status",
      titulo: "Título",
      observacoes: "Observações",
    };

    return (
      fieldMap[fieldName] ||
      fieldName.charAt(0).toUpperCase() + fieldName.slice(1)
    );
  }
}
