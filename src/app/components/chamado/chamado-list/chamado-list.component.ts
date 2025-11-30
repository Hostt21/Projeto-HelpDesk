import { Component, OnInit, ViewChild } from "@angular/core";
import { MatPaginator } from "@angular/material/paginator";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { Chamado } from "src/app/models/chamado";
import { Prioridade } from "src/app/models/prioridade-enums";
import { Status } from "src/app/models/status-enums";
import { ChamadoService } from "src/app/services/chamado.service";
import { MatSnackBar } from "@angular/material/snack-bar";

@Component({
  selector: "app-chamado-list",
  templateUrl: "./chamado-list.component.html",
  styleUrls: ["./chamado-list.component.css"],
})
export class ChamadoListComponent implements OnInit {
  ELEMENT_DATA: Chamado[] = [];
  isLoading: boolean = false;

  displayedColumns: string[] = [
    "id",
    "titulo",
    "cliente",
    "tecnico",
    "dataAbertura",
    "prioridade",
    "status",
    "acoes",
  ];
  dataSource = new MatTableDataSource<Chamado>(this.ELEMENT_DATA);

  @ViewChild(MatPaginator) paginator: MatPaginator;

  Prioridade = Prioridade;
  Status = Status;

  constructor(
    private service: ChamadoService,
    private toast: ToastrService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.findAll();
  }

  findAll(): void {
    this.service.findAll().subscribe((resposta) => {
      this.ELEMENT_DATA = resposta;
      this.dataSource = new MatTableDataSource<Chamado>(resposta);
      this.dataSource.paginator = this.paginator;
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  getCorPrioridade(prioridade: number): string {
    switch (prioridade) {
      case Prioridade.BAIXA:
        return "prioridade-baixa";
      case Prioridade.MEDIA:
        return "prioridade-media";
      case Prioridade.ALTA:
        return "prioridade-alta";
      default:
        return "";
    }
  }

  getTextoPrioridade(prioridade: number): string {
    switch (prioridade) {
      case Prioridade.BAIXA:
        return "BAIXA";
      case Prioridade.MEDIA:
        return "MÉDIA";
      case Prioridade.ALTA:
        return "ALTA";
      default:
        return "N/A";
    }
  }

  getCorStatus(status: number): string {
    switch (status) {
      case Status.ABERTO:
        return "status-aberto";
      case Status.ANDAMENTO:
        return "status-andamento";
      case Status.ENCERRADO:
        return "status-encerrado";
      default:
        return "";
    }
  }

  getTextoStatus(status: number): string {
    switch (status) {
      case Status.ABERTO:
        return "ABERTO";
      case Status.ANDAMENTO:
        return "ANDAMENTO";
      case Status.ENCERRADO:
        return "ENCERRADO";
      default:
        return "N/A";
    }
  }

  formatarData(data: string): string {
    if (!data) return "-";
    return new Date(data).toLocaleDateString("pt-BR");
  }

  delete(id: any): void {
    const confirmacao = this.snackBar.open(
      `Tem certeza que deseja excluir este chamado?`,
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
          this.snackBar.open(
            `Chamado "${"titulo"}" excluído com sucesso!`,
            "✓",
            {
              duration: 4000,
              horizontalPosition: "center",
              verticalPosition: "bottom",
              panelClass: ["success-snackbar", "custom-snackbar"],
            }
          );
          this.findAll();
        },
        error: () => {},
      });
    });
  }
}
