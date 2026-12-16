import { ProcesoAgrupado, ProcesoHijo } from "../../interfaces/seguimiento.interface";
import { AfterViewInit, Component, OnInit, ViewChild } from "@angular/core";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { LazyLoadEvent, SelectItem } from "primeng/api";
import { Router } from "@angular/router";
import { InformacionPlanificacionComponent } from "../../components/informacion-planificacion/informacion-planificacion";
import { IndicadoresComponent } from "../../components/indicadores/indicadores";
import { JasperComponent } from "@cima/util/componentes/jasper/componentes/jasper.component";
import { LovAgenciasComponent } from "@cima/modulos/generales/lov/oficinas/componentes/lov.agencias.component";
import { SharedModule } from '@cima/util/shared/shared.module';
import { AccordionModule } from 'primeng/accordion';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { TablePlanificacionComponent } from '../../components/table-planificacion/table-planificacion';

import { LovUsuariosOriginacionComponent } from "../../lov/usuarios/lov.usuarios.component";

@Component({
    selector: 'app-seguimiento-jefe-agencia',
    templateUrl: 'seguimientojefeagencia.html',
    styleUrls: ['seguimientojefeagencia.scss'],
    standalone: true,
    imports: [SharedModule, AccordionModule, JasperModule, LovAgenciasComponent, InformacionPlanificacionComponent, IndicadoresComponent, TablePlanificacionComponent],
})
export class SeguimientoJefeAgenciaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(InformacionPlanificacionComponent)
    public infoPlanificacion: InformacionPlanificacionComponent;

    @ViewChild(IndicadoresComponent)
    public indicadoresComponent: IndicadoresComponent;

    @ViewChild(LovAgenciasComponent, { static: true })
    public lovAgencias: LovAgenciasComponent;

    @ViewChild('reportegeneral', { static: false })
    public jasperReporteGeneral: JasperComponent;

    public rowsPagination: number = 10;
    public totalRegistros: number = 0;
    public procesosAgrupados: ProcesoAgrupado[];
    public mostrarDialogoSeguimiento: boolean = false;
    public ltiposprocesos: SelectItem[] = [];
    public lestadosprocesos: SelectItem[] = [];
    public seleccionadotipoproceso: number = 9;
    public seleccionadoestadoproceso: number = null;

    public constructor(router: Router, appService: AppService) {
        super(router, appService, 'ToProceso', 'SEGUIMIENTO', false);
        this.componentehijo = this;
    }

    public ngOnInit(): void {
        super.init(this.route);
        this.mcampos.fdesde = new Date();
        this.mcampos.fhasta = new Date();
        this.consultarCatalogos();
    }

    public ngAfterViewInit(): void {
        this.obtenerProcesos();
    }

    public generateJasperReportExcel(): void {
        this.rqMantenimiento.cmodulo = 0;
        this.rqMantenimiento.ctransaccion = 100;

        // Parametros
        this.llenarReporteParametros();
        this.jasperReporteGeneral.generaReporteCore();
    }

    private llenarReporteParametros() {
        this.jasperReporteGeneral.nombreReporteJasper = '41/cumplimiento_asesor_captacion.jasper';
        this.jasperReporteGeneral.nombreArchivo = 'cumplimiento' + '-' + this.fechaactualinteger;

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

    /**
    * Se agrego procesoshijos[0].cpersonareal para definir si el proceso es de una persona real o temporal
    * Se agrego tipopersona (N o J) para identificar si el cpersona es natural o juridica
    */
    public mostrarDialogoSegui(procesoshijos: ProcesoHijo[]): void {
        let tipopersona = 'N'
        if (procesoshijos[0].cpersonajuridicatmp != null) {
            tipopersona = 'J'
        }
        this.mostrarDialogoSeguimiento = true;
        this.infoPlanificacion.cargarProcesosHijos(procesoshijos);
        const procesosValidos = procesoshijos.filter(proc => proc.cestadoproceso !== 0);
        if (procesosValidos.length > 0) {
            const procagrupado = this.procesosAgrupados
                .find(proc => proc.pk.csolicitudproceso === procesosValidos[0].pk.csolicitudproceso && proc.pk.secuencia === procesosValidos[0].pk.secuencia);
            this.infoPlanificacion.cargarUsuarioAsesor(procesosValidos[0].cusuarioasesor);
            this.infoPlanificacion.consultarPersonaTemporal(tipopersona === 'J' ? procesosValidos[0].cpersonajuridicatmp : procesosValidos[0].cpersonatmp,
                procesoshijos[0].cpersonareal !== null ? procesoshijos[0].cpersonareal : procesoshijos[0].cpersona, !!procagrupado?.identificacion, tipopersona);
            this.infoPlanificacion.cargarDatos(procesosValidos[0].fproxseguimiento, procesosValidos[0].observacion);
            this.infoPlanificacion.consultarTimeline(procesosValidos[0].pk.csolicitudproceso, procagrupado);
        }
    }

    public obtenerProcesos(offset: number = 0, identificacion: string = null, nombre: string = null): void {
        this.rqConsulta.CODIGOCONSULTA = 'PROCESOSAGRUPADOS';
        this.rqConsulta.rows = this.rowsPagination;
        this.rqConsulta.offset = offset;
        this.rqConsulta.identificacion = identificacion;
        this.rqConsulta.nombrepersona = nombre?.toUpperCase();
        this.rqConsulta.cestadoproceso = this.seleccionadoestadoproceso;
        this.rqConsulta.csucursalagencia = this.mcampos.csucursal;
        this.rqConsulta.fdesde = this.fechaToString(this.mcampos.fdesde);
        this.rqConsulta.fhasta = this.fechaToString(this.mcampos.fhasta);
        this.rqConsulta.procesosignorar = [];
        this.rqConsulta.indicadores = true;
        this.consultarIndicadores();
        super.consultar();
    }

    private consultarIndicadores(): void {
        this.indicadoresComponent?.consultarIndicadores({
            fdesde: this.fechaToString(this.mcampos.fdesde),
            fhasta: this.fechaToString(this.mcampos.fhasta),
            csucursal: this.mcampos.csucursal
        });
    }

    public cargarProcesos(event: LazyLoadEvent): void {
        const identificacion = event.filters.identificacion?.value || null;
        const nombre = event.filters.nombre?.value || null;
        this.rowsPagination = event.rows ?? this.rowsPagination;
        this.obtenerProcesos(event.first ?? -1 + 1, identificacion, nombre);
    }

    public postQuery(resp: any): void {
        //metodo que captura las identificaciones para el seguimiento (de las prospecciones realizadas y que necesitan pasar al siguiente proceso)
        if (resp.PROCESOS) {
            resp.PROCESOS.forEach(proc => {
                this.infoPlanificacion.lidentificaciones.push({
                    cpersona: (proc.hasOwnProperty('procesos') && proc.procesos.length > 0) ? (proc.procesos[0].cpersona ? proc.procesos[0].cpersona :
                        proc.procesos[0].cpersonatmp != null ? proc.procesos[0].cpersonatmp : proc.procesos[0].cpersonajuridicatmp) : (proc.cpersona ? proc.cpersona : proc.cpersonatmp != null ? proc.cpersonatmp : proc.cpersonajuridicatmp),
                    identificacion: proc.identificacion
                });
            });
        }

        this.procesosAgrupados = resp.PROCESOS;
        this.procesosAgrupados = this.procesosAgrupados.map(proc => {
            if (proc.procesos.length % 2 !== 0) {
                proc.procesos[proc.procesos.length - 1].full = true;
            }
            return proc;
        });
        this.totalRegistros = resp.totalregistros;
    }

    public postCommit(): void {
    }

    public dateChange(event: string): void {
        if (event === "desde") {
            this.mcampos.fhasta = this.mcampos.fdesde;
        }
        this.obtenerProcesos();
    }

    private consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const conTipProcesos = super.crearConsulta('ToTipoProceso', 'Y', 't.pk', { estado: 1 }, {}, {});
        this.addConsultaCatalogos('TIPOPROCESO', conTipProcesos, this.ltiposprocesos, super.llenaListaCatalogo, 'pk', this.componentehijo, false, 'descripcion');

        const conEstadoProcesos = super.crearConsulta('ToEstadoProceso', 'Y', 't.pk', { estado: 1 }, { pk: 'not in (0, 1)' }, {});
        this.addConsultaCatalogos('TOESTADOPROCESO', conEstadoProcesos, this.lestadosprocesos, super.llenaListaCatalogo, 'pk', this.componentehijo, false, 'descripcion');

        this.ejecutarConsultaCatalogos();
    }

    public postQueryCatalogos(): void {
        this.lestadosprocesos = [{ label: 'TODOS', value: null }, ...this.lestadosprocesos];
    }

    public mostrarLovAgencias(): void {
        this.lovAgencias.showDialog();
    }

    public fijarLovAgenciasSelected(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.csucursal = reg.registro.pk.csucursal;
            this.mcampos.cagencia = reg.registro.pk.cagencia;
            this.mcampos.nsucursal = reg.registro.mdatos.nsucursal;
        }
    }
}