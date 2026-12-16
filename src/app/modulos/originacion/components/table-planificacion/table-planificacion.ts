import { AfterViewInit, Component, EventEmitter, Input, Output } from "@angular/core";
import { Router } from "@angular/router";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { LazyLoadEvent } from "primeng/api";
import { ProcesoAgrupado, ProcesoHijo, ProcesoWorksheetData } from "../../interfaces/seguimiento.interface";
import { ExcelGeneratorService } from "../../services/excel-generatos.service";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
  selector: 'app-table-planificacion',
  templateUrl: 'table-planificacion.html',
  styleUrls: ['table-planificacion.scss'],
  standalone: true,
  imports: [SharedModule],
  providers: [ExcelGeneratorService],
})
export class TablePlanificacionComponent implements AfterViewInit {
  @Input()
  public procesosAgrupados: ProcesoAgrupado[] = [];

  @Input()
  public lazy: boolean = true;

  @Input()
  public rowsPagination: number;

  @Input()
  public totalRegistros: number;

  @Input()
  public showFiltros: boolean = false;

  @Input()
  public showExports: boolean = false;

  @Input()
  public jasper: boolean = false;

  @Input()
  public key: string;

  @Input()
  public iconRow: string = 'pi pi-pencil';

  @Output()
  public changePageEvent: EventEmitter<LazyLoadEvent> = new EventEmitter();

  @Output('selectedProceso')
  public selectedProcesoEvent: EventEmitter<ProcesoHijo[]> = new EventEmitter();

  public constructor(private excelService: ExcelGeneratorService) {
  }

  public ngAfterViewInit(): void {
    const identificacionInput = document.querySelector(`#identificacion-filter${this.key} input`)
    identificacionInput?.setAttribute("placeholder", "Buscar por identificación");

    const nombreInput = document.querySelector(`#nombre-filter${this.key} input`)
    nombreInput?.setAttribute("placeholder", "Buscar por nombre");
  }

  public onChangePage(event: LazyLoadEvent): void {
    this.changePageEvent.emit(event);
  }

  public onClickProceso(procesos: ProcesoHijo[]): void {
    this.selectedProcesoEvent.emit(procesos);
  }

  public exportExcel(): void {
    let procesosExcel: ProcesoWorksheetData[] = [];

    this.procesosAgrupados.forEach(proc => {
      const procesos = proc.procesos.map<ProcesoWorksheetData>(p => ({
        'Identificacion': proc.identificacion,
        'Nombre': proc.nombre,
        'Codigo proceso': p.pk.csolicitudproceso,
        'Secuencia': p.pk.secuencia,
        'Observacion': p.observacion,
        'Producto': p.producto.nombre,
        'Canal': p.ccanal,
        'Fecha proximo seguimiento': p.fproxseguimiento,
        'Monto': p.monto,
        'Plazo (dias)': p.plazo,
        'Tasa': p.tasa,
        'Estado proceso': p.nestadoproceso,
        'Codigo usuario asesor': p.cusuarioasesor
      }));

      procesosExcel = [...procesosExcel, ...procesos];
    });

    const blobExcel = this.excelService.generarExcelRuteo(procesosExcel);

    const url = URL.createObjectURL(blobExcel);
    window.location.assign(url);
  }
}