import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { API_CONFIG } from "../config/api.config";
import { Credenciais } from "../models/credenciais";
import { Perfil } from "../models/perfil-enums";
import { JwtHelperService } from "@auth0/angular-jwt";

@Injectable({
  providedIn: "root",
})
export class AuthService {
  jwtService: JwtHelperService = new JwtHelperService();
  constructor(
    private http: HttpClient,
    private router: Router,
    private toast: ToastrService
  ) {}

  authenticate(creds: Credenciais) {
    return this.http.post(`${API_CONFIG.baseUrl}/login`, creds, {
      observe: "response",
      responseType: "text",
    });
  }

  successfulLogin(authToken: string) {
    localStorage.setItem("token", authToken);
  }

  isAuthenticated(): boolean {
    let token = localStorage.getItem("token");
    if (token != null) {
      return !this.isTokenExpired(token);
    }
    return false;
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const exp = payload.exp * 1000;
      return Date.now() > exp;
    } catch (e) {
      return true;
    }
  }

  logout() {
    // Limpa o localStorage
    localStorage.clear();

    // Opcional: Chamar endpoint de logout da API se existir
    // this.http.post(`${API_CONFIG.baseUrl}/logout`, {}).subscribe();

    // Navega para login
    this.router.navigate(["/login"]);
  }

  getToken(): string | null {
    return localStorage.getItem("token");
  }

  getPerfis(): Perfil[] {
    const token = localStorage.getItem("token");
    if (!token) return [];

    try {
      // O token JWT deve conter um campo chamado 'perfis'
      // Este campo deve ser um array de códigos numéricos (ex: [0, 1, 2])
      const decodedToken = this.jwtService.decodeToken(token);
      return decodedToken.perfis || [];
    } catch (e) {
      console.error("Erro ao decodificar token para obter perfis:", e);
      return [];
    }
  }

  getUsuarioLogado(): any {
    const token = this.getToken();
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return payload;
      } catch (e) {
        return null;
      }
    }
    return null;
  }
}
