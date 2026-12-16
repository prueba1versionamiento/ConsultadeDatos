import { AfterViewInit, Component, EventEmitter, OnInit, Output, ViewChild } from "@angular/core";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Router } from "@angular/router";
import { FiltrosPlanificacionComponent } from "../../components/filtros-planificacion/filtros-planificacion.component";
import { JasperComponent } from "@cima/util/componentes/jasper/componentes/jasper.component";
import { NgForm } from '@angular/forms';
import { SelectItem } from "primeng/api";
import { SharedModule } from '@cima/util/shared/shared.module';
import { AccordionModule } from 'primeng/accordion';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-reporte-prospeccion',
    templateUrl: 'prospeccion-reporte.html',
    styleUrls: ['prospeccion-reporte.scss'],
    standalone: true,
    imports: [SharedModule, AccordionModule, JasperModule],
})
export class ProspeccionReporteComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(FiltrosPlanificacionComponent, { static: true })
    private filtro: FiltrosPlanificacionComponent;

    @ViewChild('reportegeneral', { static: false })
    public jasperReporteGeneral: JasperComponent;

    @Output('onFiltroChange')
    public eventoFiltro: EventEmitter<any> = new EventEmitter();

    public ltiposprocesos: SelectItem[] = [];
    public lestadosprocesos: SelectItem[] = [];
    public lsucursales: SelectItem[] = [{ label: 'TODOS', value: 0 }];
    public rowsPagination: number = 10;
    public totalRegistros: number = 0;
    public seleccionadotipoproceso: number = 9;
    public seleccionadoestadoproceso: number = 1;
    public cambiarFiltros: boolean = true;

    public constructor(router: Router, appService: AppService) {
        super(router, appService, 'ToProceso', 'PROSPECCION', false);
        this.componentehijo = this;
    }
    ngAfterViewInit(): void {
    }

    public ngOnInit(): void {
        super.init(this.route);
        this.mcampos.fdesde = new Date();
        this.mcampos.fhasta = new Date();
        this.consultarCatalogos();
    }

    public dateChange(event: string): void {
        if (event === "desde") {
            this.mcampos.fhasta = this.mcampos.fdesde;
        }
        this.eventoFiltro.emit();
    }


    private consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const conTipProcesos = super.crearConsulta('ToTipoProceso', 'Y', 't.pk', { estado: 1 }, {}, {});
        this.addConsultaCatalogos('TIPOPROCESO', conTipProcesos, this.ltiposprocesos, super.llenaListaCatalogo, 'pk', this.componentehijo, false, 'descripcion');

        const conEstadoProcesos = super.crearConsulta('ToEstadoProceso', 'Y', 't.pk', { estado: 1 }, { pk: 'in (1)' }, {});
        this.addConsultaCatalogos('TOESTADOPROCESO', conEstadoProcesos, this.lestadosprocesos, super.llenaListaCatalogo, 'pk', this.componentehijo, false, 'descripcion');

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 1000;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        this.ejecutarConsultaCatalogos();
    }

    public generateJasperReportExcel(): void {
        this.rqMantenimiento.cmodulo = 0;
        this.rqMantenimiento.ctransaccion = 100;

        // Parametros
        this.llenarReporteParametros();
        this.jasperReporteGeneral.generaReporteCore();
    }

    private llenarReporteParametros() {
        this.jasperReporteGeneral.nombreReporteJasper = '41/prospeccion_ingresadas.jasper';
        this.jasperReporteGeneral.nombreArchivo = 'PROSPECCIONES_INGRESADAS';

        if (this.mcampos.csucursal !== undefined) {
            this.jasperReporteGeneral.parametros.csucursaloriginacion = this.mcampos.csucursal;
        } else {
            this.jasperReporteGeneral.parametros.csucursaloriginacion = 0;
        }

        if (this.seleccionadoestadoproceso == null) {
            this.jasperReporteGeneral.parametros.cestadoproceso = 0;
        } else {
            this.jasperReporteGeneral.parametros.cestadoproceso = this.seleccionadoestadoproceso;
        }

        this.jasperReporteGeneral.parametros.cusuariooriginacion = '0';
        this.jasperReporteGeneral.parametros.finicio = this.fechaToString(this.mcampos.fdesde);
        this.jasperReporteGeneral.parametros.ffin = this.fechaToString(this.mcampos.fhasta);
    }

}