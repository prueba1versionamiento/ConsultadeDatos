import { ProcesoAgrupado, ProcesoHijo, RegistroActividad } from "../../interfaces/seguimiento.interface";
import { AfterViewInit, Component, OnInit, ViewChild } from "@angular/core";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { LazyLoadEvent } from "primeng/api";
import { Router } from "@angular/router";
import { FiltrosPlanificacionComponent } from "../../components/filtros-planificacion/filtros-planificacion.component";
import { InformacionPlanificacionComponent } from "../../components/informacion-planificacion/informacion-planificacion";
import { IndicadoresComponent } from "../../components/indicadores/indicadores";
import { JasperComponent } from "@cima/util/componentes/jasper/componentes/jasper.component";
import { SharedModule } from '@cima/util/shared/shared.module';
import { AccordionModule } from 'primeng/accordion';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { TablePlanificacionComponent } from "../../components/table-planificacion/table-planificacion";
@Component({
    selector: 'app-seguimiento',
    templateUrl: 'seguimiento.html',
    styleUrls: ['seguimiento.scss'],
    standalone: true,
    imports: [SharedModule, AccordionModule, JasperModule, InformacionPlanificacionComponent, TablePlanificacionComponent, FiltrosPlanificacionComponent],
})
export class SeguimientoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(InformacionPlanificacionComponent)
    public infoPlanificacion: InformacionPlanificacionComponent;

    @ViewChild(IndicadoresComponent)
    public indicadoresComponent: IndicadoresComponent;

    @ViewChild(FiltrosPlanificacionComponent, { static: true })
    private filtro: FiltrosPlanificacionComponent;

    @ViewChild('reportegeneral', { static: false })
    public jasperReporteGeneral: JasperComponent;

    @ViewChild('reportecerradosdpf', { static: false })
    public jasperCerradosDpf: JasperComponent;

    public procesoHijoSeleccionado: ProcesoHijo;

    public rowsPagination: number = 10;
    public totalRegistros: number = 0;

    public procesosAgrupados: ProcesoAgrupado[];
    public mostrarDialogoSeguimiento: boolean = false;

    habilitaimpresionDpf = false;

    //variable que almacena todas las identificaciones de las personas en prospeccion
    lidentificaciones: any[] = [];

    public constructor(router: Router, appService: AppService) {
        super(router, appService, 'ToProceso', 'SEGUIMIENTO', false);
        this.componentehijo = this;
    }

    public ngOnInit(): void {
        super.init(this.route);
    }

    public ngAfterViewInit(): void {
        if (this.tran === 9 || this.tran == 12) {
            this.filtro.setLovAgenciaUsuario(this.appService.dtoServicios.mradicacion);
        }

        if (this.tran === 10 || this.tran === 11) {
            this.filtro.setLovAgencia(this.appService.dtoServicios.mradicacion);
        }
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
        this.jasperReporteGeneral.nombreArchivo = 'cumplimiento_asesor_captacion' + '-' + this.fechaactualinteger;

        if (this.filtro.mcampos.cusuario == undefined) {
            this.jasperReporteGeneral.parametros.cusuariooriginacion = '0';
        } else {
            this.jasperReporteGeneral.parametros.cusuariooriginacion = this.filtro.mcampos.cusuario;
        }

        if (this.filtro.mcampos.csucursal !== undefined) {
            this.jasperReporteGeneral.parametros.csucursaloriginacion = this.filtro.mcampos.csucursal;
        } else {
            this.jasperReporteGeneral.parametros.csucursaloriginacion = 0;
        }

        if (this.filtro.seleccionadoestadoproceso == null) {
            this.jasperReporteGeneral.parametros.cestadoproceso = 0;
        } else {
            this.jasperReporteGeneral.parametros.cestadoproceso = this.filtro.seleccionadoestadoproceso;
        }

        this.jasperReporteGeneral.parametros.finicio = this.fechaToString(this.filtro.mcampos.fdesde);
        this.jasperReporteGeneral.parametros.ffin = this.fechaToString(this.filtro.mcampos.fhasta);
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
        this.rqConsulta.cestadoproceso = this.filtro.seleccionadoestadoproceso;
        this.rqConsulta.csucursalagencia = this.filtro.mcampos.csuursal;
        this.rqConsulta.cusuarioasesor = this.filtro.mcampos.cusuario;
        this.rqConsulta.fdesde = this.fechaToString(this.filtro.mcampos.fdesde);
        this.rqConsulta.fhasta = this.fechaToString(this.filtro.mcampos.fhasta);
        this.rqConsulta.procesosignorar = [];
        this.rqConsulta.indicadores = false;
        if (this.tran === 5 || this.tran === 11 || this.tran === 12) {
            this.rqConsulta.indicadores = true;
            this.consultarIndicadores();
        }
        super.consultar();
    }

    public onChangeFilters(): void {
        if (this.tran === 5 || this.tran === 11 || this.tran === 12) {
            this.rqConsulta.indicadores = true;
            this.consultarIndicadores();
        }
        this.obtenerProcesos();
    }

    private consultarIndicadores(): void {
        this.indicadoresComponent?.consultarIndicadores({
            fdesde: this.fechaToString(this.filtro.mcampos.fdesde),
            fhasta: this.fechaToString(this.filtro.mcampos.fhasta),
            csucursal: this.filtro.mcampos.csucursal,
            cusuarioasesor: this.filtro.mcampos.cusuario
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

    public guardarSeguimiento(): void {
        this.rqMantenimiento.cmodulo = this.mod;
        this.rqMantenimiento.ctransaccion = this.tran;
        const [actividad, procesohijos] = this.infoPlanificacion.obtenerActividad();
        if (actividad.fseguimiento && !this.validarFecha(actividad.fseguimiento, actividad.hseguimiento)) {
            return;
        }
        if (this.validarCoperacion(procesohijos)) {
            return;
        }
        if (actividad.cusuarioasesor && actividad.fseguimiento && actividad.cresultado === 1) {
            this.parseProcesoHijos(procesohijos, actividad, true);
        } else {
            this.parseProcesoHijos(procesohijos, actividad);
        }
        this.mostrarDialogoSeguimiento = false;
        const mantenimiento = this.getMantenimiento(1);
        mantenimiento.upd = mantenimiento.ins.map(i => ({ ...i, actualizar: true, esnuevo: false }));
        mantenimiento.ins = [];
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
        let tipopersona = 'N'
        if (procesohijos[0].cpersonajuridicatmp != null) {
            tipopersona = 'J'
        }
        if (tipopersona === 'J') {
            super.addMantenimientoPorAlias("DATOSPERSONALES", this.infoPlanificacion.obtenerMantenimientoDatosPersonalesJuridicas());
        } else {
            super.addMantenimientoPorAlias("DATOSPERSONALES", this.infoPlanificacion.obtenerMantenimientoDatosPersonales());
        }
        super.addMantenimientoPorAlias("DIRECCIONDOMICILIO", this.infoPlanificacion.obtenerMantenimientoDireccionDomicilio());
        super.addMantenimientoPorAlias("DIRECCIONTRABAJO", this.infoPlanificacion.obtenerMantenimientoDireccionTrabajo());
        super.grabar();
    }

    private validarFecha(fseguimiento: Date, horaseguimiento: string): boolean {
        if (!fseguimiento && !horaseguimiento) return true;

        if (fseguimiento && !horaseguimiento) {
            fseguimiento.setHours(0, 0, 0, 0);
            if (fseguimiento.valueOf() == new Date().setHours(0, 0, 0, 0).valueOf()) {
                this.mostrarMensajeError("DEBE INGRESAR UNA HORA SI SE ELIGE LA FECHA ACTUAL");
                return false;
            }
        }

        if (!horaseguimiento) return true;

        const horaSplitted = horaseguimiento.split(':');
        if (horaSplitted.length < 2) {
            this.mostrarMensajeError("INGRESE UNA HORA VÁLIDA, DEBE CONTENER HORA Y MINUTO");
            return false;
        }

        const valid = /^([01][0-9]|2[0-3]):([0-5][0-9])$/.test(horaseguimiento);

        if (!valid) {
            this.mostrarMensajeError("INGRESE UNA HORA VÁLIDA, EL FORMATO DEBE SER 24 HORAS");
            return false;
        }

        const dateSelected = new Date(fseguimiento.getTime());

        const [hour] = horaSplitted;
        dateSelected.setHours(Number(hour));
        dateSelected.setMinutes(0);
        dateSelected.setSeconds(0);
        dateSelected.setMilliseconds(0);

        const currentDate = new Date();
        currentDate.setMinutes(0);
        currentDate.setSeconds(0);
        currentDate.setMilliseconds(0);

        if (dateSelected < currentDate) {
            this.mostrarMensajeError("INGRESE UNA HORA VÁLIDA, DEBE SER MAYOR O IGUAL A LA HORA ACTUAL");
            return false;
        }

        return true;
    }

    private crearFechaSeguimiento(actividad: RegistroActividad): string {
        if (!actividad.fseguimiento) {
            return null;
        }
        const fseguimiento = this.fechaToString(actividad.fseguimiento);
        if (actividad.hseguimiento) {
            return fseguimiento + ` ${actividad.hseguimiento}:00`;
        } else {
            return fseguimiento + " 08:30:00";
        }
    }

    public parseProcesoHijos(procesohijos: ProcesoHijo[], actividad: RegistroActividad, changeState: boolean = false): void {
        let aumentarEstado = true;
        let noEliminados = 0;
        if (procesohijos.length === 0) return;
        this.lregistros = [];
        procesohijos.forEach(proc => {
            if (proc.cestadoproceso !== 0) {
                this.rqMantenimiento.mdatos.rangoinferior = proc.cestadoproceso;
                proc.cestadoproceso = this.infoPlanificacion.cestadoactual;
                noEliminados = noEliminados + 1;
            }

            this.registro.cresultado = actividad.cresultado;
            this.registro.fultiseguimiento = proc.fproxseguimiento;
            this.registro.fproxseguimiento = this.crearFechaSeguimiento(actividad);
            this.registro.cusuarioasesor = actividad.cusuarioasesor;
            this.registro.cestadoproceso = proc.cestadoproceso;
            this.registro.observacion = proc.observacion;
            this.rqMantenimiento.mdatos.proceso = this.infoPlanificacion.selectionEnabled;
            this.registro.pk = { ...proc.pk };
            if (changeState && actividad.cresultado === 1) {
                //ACTUALIZAR PROXIMO ESTADO
                if (aumentarEstado) {
                    this.infoPlanificacion.cestadoactual = this.infoPlanificacion.cestadoactual + 1;
                    aumentarEstado = false;
                }
                this.rqMantenimiento.mdatos.rangosuperior = this.infoPlanificacion.cestadoactual;
                if (proc.cestadoproceso !== 0) {
                    if (this.infoPlanificacion.cestadoactual == 6) {
                        this.registro.cresultado = 3;
                        if (proc.cproducto == 1 && proc.cmodulo == 6) {
                            this.registro.coperacion = this.infoPlanificacion.actividadComponente.registro.coperacion;
                        }
                    }
                    this.registro.cestadoproceso = this.infoPlanificacion.cestadoactual;
                    this.registro.observacion = actividad.observacion;
                }
            } else if (actividad.cresultado === 2 || actividad.cresultado === 0) {
                this.rqMantenimiento.mdatos.rangosuperior = this.infoPlanificacion.cestadoactual;
                if (proc.cestadoproceso !== 0)
                    this.registro.observacion = actividad.observacion;
            }
            if (proc.cestadoproceso === 5 && proc.cresultado === 2 && this.registro.cresultado === 2) {
                this.rqMantenimiento.mdatos.rangosuperior = 6;
                this.registro.cestadoproceso = 6;
                this.registro.cresultado = 4;
                this.registro.observacion = actividad.observacion;
            }

            if (proc.monto) {
                this.mapDatosSimulacion(proc);
            }
            this.registro.aniofabricacion = proc.aniofabricacion;
            this.registro.montogarantia = proc.montogarantia;
            this.registro.tipovehiculo = proc.tipovehiculo;
            this.registro.montodpf = proc.montodpf;
            this.registro.tasadpf = proc.tasadpf;
            this.registro.actualizar = false;
            this.registro.esnuevo = true;
            this.actualizar();
            this.crearNuevo();
        });
        if (noEliminados === 0) {
            this.rqMantenimiento.mdatos.rangosuperior = noEliminados;
            this.rqMantenimiento.mdatos.rangoinferior = noEliminados;
        }
    }

    public mapDatosSimulacion(procesohijo: ProcesoHijo): void {
        this.registro.monto = procesohijo.monto;
        this.registro.plazo = procesohijo.plazo;
        this.registro.tasa = procesohijo.tasa;
        this.registro.cproductosim = procesohijo.cproductosim;
        this.registro.ctipoproductosim = procesohijo.ctipoproductosim;
        this.registro.interesanticipado = procesohijo.interesanticipado;
        this.registro.cbasecalculo = procesohijo.cbasecalculo;
        this.registro.ctabla = procesohijo.ctabla;
        this.registro.cfrecuencia = procesohijo.cfrecuencia;
        this.registro.numerocuotas = procesohijo.numerocuotas;
        this.registro.escalculosobresaldo = procesohijo.escalculosobresaldo;
        this.registro.firmaconcodeudor = procesohijo.firmaconcodeudor;
    }

    public postCommit(): void {
        this.obtenerProcesos();
    }

    public cancelarSeguimiento(): void {
        this.mostrarDialogoSeguimiento = false;
        this.limpiarMensajes();
    }

    /**
     * Valida que requiera seleccionar el coperacion
     * @returns 
     */
    private validarCoperacion(procesohijos: ProcesoHijo[]): boolean {
        var dpfEliminado: boolean = false;
        if (procesohijos.some(item => item.cestadoproceso === 0 && item.cproducto == 1 && item.cmodulo == 6))
            dpfEliminado = true;

        if (!dpfEliminado && this.infoPlanificacion.validarOperacion()) {
            this.mostrarMensajeError("DEBE SELECCIONAR UNA OPERACION DE PLAZO FIJO");
            return true;
        }
        return false
    }
}