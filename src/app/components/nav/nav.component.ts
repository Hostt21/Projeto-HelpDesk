import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { AuthService } from "src/app/services/auth.service";

@Component({
  selector: "app-nav",
  templateUrl: "./nav.component.html",
  styleUrls: ["./nav.component.css"],
})
export class NavComponent implements OnInit {
  isSidebarOpen = false;
  userName: string = "";
  userEmail: string = "";
  chamadosPendentes: number = 3; // Exemplo - você pode buscar isso de um serviço

  constructor(
    private authService: AuthService,
    private toast: ToastrService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadUserInfo();
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar() {
    this.isSidebarOpen = false;
  }

  logout(event: Event) {
    event.preventDefault();
    this.authService.logout();
    this.router.navigate(["/login"]);
  }

  private loadUserInfo() {
    const user = this.authService.getUsuarioLogado();
    if (user && user.sub) {
      this.userName = user.sub;
      this.userEmail = user.email; // Adapte conforme seu modelo de usuário
    }
  }
}
