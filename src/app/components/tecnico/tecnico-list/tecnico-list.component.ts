import { Component, OnInit, ViewChild } from "@angular/core";
import { MatPaginator } from "@angular/material/paginator";
import { MatSnackBar } from "@angular/material/snack-bar";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { Tecnico } from "src/app/models/tecnico";
import { TecnicoService } from "src/app/services/tecnico.service";

@Component({
  selector: "app-tecnico-list",
  templateUrl: "./tecnico-list.component.html",
  styleUrls: ["./tecnico-list.component.css"],
})
export class TecnicoListComponent implements OnInit {
  ELEMENT_DATA: Tecnico[] = [];
  isLoading: boolean = false;

  displayedColumns: string[] = [
    "id",
    "nome",
    "cpf",
    "email",
    "perfis",
    "dataCriacao",
    "acoes",
  ];
  dataSource = new MatTableDataSource<Tecnico>(this.ELEMENT_DATA);

  @ViewChild(MatPaginator) paginator: MatPaginator;

  constructor(
    private service: TecnicoService,
    private toast: ToastrService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.findAll();
  }

  findAll() {
    this.isLoading = true;
    this.service.findAll().subscribe({
      next: (resposta) => {
        this.ELEMENT_DATA = resposta;
        this.dataSource = new MatTableDataSource<Tecnico>(resposta);
        this.dataSource.paginator = this.paginator;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  delete(id: any, nome: string): void {
    const confirmacao = this.snackBar.open(
      `Tem certeza que deseja excluir o Técnico "${nome}"?`,
      "CONFIRMAR",
      {
        duration: 10000,
        horizontalPosition: "center",
        verticalPosition: "top",
        panelClass: ["warning-snackbar", "custom-snackbar"],
      }
    );

    confirmacao.onAction().subscribe(() => {
      this.service.delete(id).subscribe({
        next: () => {
          this.snackBar.open(`Técnico "${nome}" excluído com sucesso!`, "✓", {
            duration: 9000,
            horizontalPosition: "center",
            verticalPosition: "bottom",
            panelClass: ["success-snackbar", "custom-snackbar"],
          });
          this.findAll();
        },
        error: (error) => {
          if (error.status === 400) {
            this.snackBar.open(
              `Não foi possível excluir "${nome}" pois existem chamados associados.`,
              "Entendi",
              {
                duration: 6000,
                horizontalPosition: "center",
                verticalPosition: "bottom",
                panelClass: ["error-snackbar", "custom-snackbar"],
              }
            );
          }
        },
      });
    });
  }
}
