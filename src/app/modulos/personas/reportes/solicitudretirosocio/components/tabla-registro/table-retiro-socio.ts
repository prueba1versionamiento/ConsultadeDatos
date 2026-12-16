import { AfterViewInit, Component, EventEmitter, Input, Output } from "@angular/core";
import { SharedModule } from "@cima/util/shared/shared.module";
import { ObjectKeysPipe } from "../pipes/object-keys.pipe";

export interface HeadersI {
  field: string;
  header: string
}

@Component({
  selector: 'app-reporte-table-retirosocio',
  templateUrl: 'table-retiro-socio.html',
  styleUrls: [],
  standalone: true,
  imports: [SharedModule, ObjectKeysPipe],
})
export class TableRetiroSocioComponent implements AfterViewInit {
  @Input()
  public lregistros: any[] = [];

  @Input()
  public lheaders: HeadersI[] = [];

  @Input()
  public lazy: boolean = true;

  @Input()
  public rowsPagination: number;

  @Input()
  public totalRegistros: number;

  @Input()
  public showFiltros: boolean = false;

  @Input()
  public key: string;

  @Input()
  public iconRow: string = 'pi pi-pencil';

  @Output()
  public changePageRightEvent: EventEmitter<Boolean> = new EventEmitter();

  @Output()
  public changePageLeftEvent: EventEmitter<Boolean> = new EventEmitter();

  public constructor() {
  }

  public ngAfterViewInit(): void {
  }

  renderToolTip(reg: any, field: string): string {
    if (field.includes('pk')) {
      const nombre: string = reg.mdatos.nombre === undefined ? '' : reg.mdatos.nombre;
      const identificacion: string = reg.mdatos.peridentificacion === undefined ? '' : reg.mdatos.peridentificacion;
      return `Nombre: ${nombre} \n Identificacion: ${identificacion}`;
    } else {
      return '';
    }
  }

  queryRight() {
    this.changePageRightEvent.emit();
  }

  queryLeft() {
    this.changePageLeftEvent.emit();
  }

}