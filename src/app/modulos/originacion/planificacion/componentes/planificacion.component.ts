import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { LazyLoadEvent } from "primeng/api";
import { FiltrosPlanificacionComponent } from "../../components/filtros-planificacion/filtros-planificacion.component";
import { InformacionPlanificacionComponent } from "../../components/informacion-planificacion/informacion-planificacion";
import { ProcesoAgrupado, ProcesoHijo, RegistroActividad } from "../../interfaces/seguimiento.interface";
import { SharedModule } from '@cima/util/shared/shared.module';
import { TablePlanificacionComponent } from '../../components/table-planificacion/table-planificacion';

@Component({
    selector: 'app-planificacion',
    templateUrl: 'planificacion.html',
    styleUrls: ['planificacion.scss', '../../seguimiento/componentes/seguimiento.scss'],
    standalone: true,
    imports: [SharedModule, InformacionPlanificacionComponent, TablePlanificacionComponent, FiltrosPlanificacionComponent],
})
export class PlanificacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(FiltrosPlanificacionComponent, { static: true })
    public filtroPlanificacion: FiltrosPlanificacionComponent;

    @ViewChild(InformacionPlanificacionComponent)
    public infoPlanificacion: InformacionPlanificacionComponent;

    public procesosAgrupados: ProcesoAgrupado[] = [];
    public procesosAgrupadosChanged: { [cod: string]: ProcesoAgrupado } = {};
    public procesosAgrupadosRuteo: ProcesoAgrupado[] = [];

    public rowsPagination: number = 10;
    public rowsPaginationRuteo: number = 10;
    public totalRegistros: number = 0;

    public mostrarDialogoPlanificacion: boolean;

    public constructor(router: Router, appService: AppService) {
        super(router, appService, 'ToProceso', 'PLANIFICACION', false);
        this.componentehijo = this;
    }

    public ngOnInit(): void {
        this.init(this.route);
    }

    public ngAfterViewInit(): void {
        if (this.tran === 7) {
            this.filtroPlanificacion.setLovAgencia(this.appService.dtoServicios.mradicacion);
        }
        if (this.tran === 8) {
            this.filtroPlanificacion.setLovAgenciaUsuario(this.appService.dtoServicios.mradicacion);
        }
        this.obtenerProcesos();
    }

    public cargarProcesos(event: LazyLoadEvent): void {
        const identificacion = event.filters.identificacion?.value || null;
        const nombre = event.filters.nombre?.value || null;
        this.rowsPagination = event.rows ?? this.rowsPagination;
        this.obtenerProcesos(event.first ?? -1 + 1, identificacion, nombre);
    }

    public obtenerProcesos(offset: number = 0, identificacion: string = null, nombre: string = null): void {
        this.rqConsulta.CODIGOCONSULTA = 'PROCESOSAGRUPADOS';
        this.rqConsulta.rows = this.rowsPagination;
        this.rqConsulta.offset = offset;
        this.rqConsulta.identificacion = identificacion;
        this.rqConsulta.nombrepersona = nombre?.toUpperCase();
        this.rqConsulta.cestadoproceso = 1;
        this.rqConsulta.csucursalagencia = this.filtroPlanificacion.mcampos.csucursal;
        this.rqConsulta.cusuarioasesor = this.filtroPlanificacion.mcampos.cusuario;
        this.rqConsulta.fdesde = this.fechaToString(this.filtroPlanificacion.mcampos.fdesde);
        this.rqConsulta.fhasta = this.fechaToString(this.filtroPlanificacion.mcampos.fhasta);
        this.rqConsulta.procesosignorar = this.procesosAgrupadosRuteo.map(proc => proc.pk.csolicitudproceso);
        this.rqConsulta.indicadores = false;
        super.consultar();
    }

    public postQuery(resp: any): void {
        //metodo que captura las identificaciones para las planificaciones (de las prospecciones realizadas y que necesitan pasar al siguiente proceso)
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
            if (this.procesosAgrupadosChanged[proc.pk.csolicitudproceso]) {
                return this.procesosAgrupadosChanged[proc.pk.csolicitudproceso];
            }
            if (proc.procesos.length % 2 !== 0) {
                proc.procesos[proc.procesos.length - 1].full = true;
            }
            return proc;
        });
        this.totalRegistros = resp.totalregistros;
    }

    /**
     * Se agrego procesoshijos[0].cpersonareal para definir si el proceso es de una persona real o temporal
     * Se agrego tipopersona (N o J) para identificar si el cpersona es natural o juridica
     */
    public mostrarDialogoPlanif(procesoshijos: ProcesoHijo[]): void {
        let tipopersona = 'N'
        if (procesoshijos[0].cpersonajuridicatmp != null) {
            tipopersona = 'J'
        }
        this.mostrarDialogoPlanificacion = true;
        this.infoPlanificacion.cargarProcesosHijos(procesoshijos);
        if (procesoshijos.length > 0) {
            const procagrupado = this.procesosAgrupados
                .find(proc => proc.pk.csolicitudproceso === procesoshijos[0].pk.csolicitudproceso && proc.pk.secuencia === procesoshijos[0].pk.secuencia);
            this.infoPlanificacion.cargarUsuarioAsesor(procesoshijos[0].cusuarioasesor);
            this.infoPlanificacion.consultarPersonaTemporal(tipopersona === 'J' ? procesoshijos[0].cpersonajuridicatmp : procesoshijos[0].cpersonatmp,
                procesoshijos[0].cpersonareal, !!procagrupado?.identificacion, tipopersona);
            this.infoPlanificacion.cargarDatos(procesoshijos[0].fproxseguimiento, procesoshijos[0].observacion);
        }
    }

    public guardarPlanificacion(): void {
        const [actividad, procesohijos] = this.infoPlanificacion.obtenerActividad();
        if (actividad.fseguimiento && !this.validarFecha(actividad.fseguimiento, actividad.hseguimiento)) {
            return;
        }
        this.rqMantenimiento.mdatos.rangoinferior = null;
        this.rqMantenimiento.mdatos.rangosuperior = null;
        this.rqMantenimiento.mdatos.finalizadorapidadpf = null;
        if (this.validarCoperacion()) {
            return;
        }
        if (actividad.cusuarioasesor && actividad.fseguimiento) {
            this.parseProcesosHijos(procesohijos, actividad, true);
        } else {
            this.parseProcesosHijos(procesohijos, actividad);
        }
        this.mostrarDialogoPlanificacion = false;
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

    private setTimeToFechaSeguimiento(actividad: RegistroActividad): void {
        if (!actividad.fseguimiento) return;

        const horaSplitted = actividad.hseguimiento ? actividad.hseguimiento.split(':') : ["08", "30"];
        if (horaSplitted.length < 2) return;

        const [hour, minutes] = horaSplitted;
        actividad.fseguimiento.setHours(Number(hour));
        actividad.fseguimiento.setMinutes(Number(minutes));
    }

    public parseProcesosHijos(procesoshijos: ProcesoHijo[], actividad: RegistroActividad, changeState: boolean = false): void {
        if (procesoshijos.length === 0) return;
        const procesosParsed: ProcesoHijo[] = [];
        this.lregistros = [];
        let tipopersona = 'N'
        if (procesoshijos[0].cpersonajuridicatmp != null) {
            tipopersona = 'J'
        }
        procesoshijos.forEach(proc => {
            const procCopia: ProcesoHijo = JSON.parse(JSON.stringify(proc));
            procCopia.cresultado = this.registro.cresultado = 0;
            this.setTimeToFechaSeguimiento(actividad);
            procCopia.fproxseguimiento = actividad.fseguimiento?.getTime()?.toString();
            this.registro.fproxseguimiento = this.crearFechaSeguimiento(actividad);
            procCopia.cusuarioasesor = this.registro.cusuarioasesor = actividad.cusuarioasesor;
            this.registro.cestadoproceso = procCopia.cestadoproceso;
            if (procCopia.cestadoproceso !== 0)
                procCopia.cestadoproceso = this.registro.cestadoproceso = 1;
            this.registro.observacion = procCopia.observacion;
            this.registro.pk = { ...procCopia.pk };

            if (changeState && procCopia.cestadoproceso !== 0) {
                if (procCopia.proximosEstadosProcesos.length > 0) {
                    const proxEstadosNoEliminado = procCopia.proximosEstadosProcesos.filter(estados => estados.cestadoproceso !== 0);
                    if (proxEstadosNoEliminado.length > 0) {
                        procCopia.cestadoproceso = this.registro.cestadoproceso = proxEstadosNoEliminado[0].cestadoproceso;
                        procCopia.nestadoproceso = proxEstadosNoEliminado[0].nestadoproceso;
                        procCopia.estadoprocesocolor = proxEstadosNoEliminado[0].estadoprocesocolor;
                        procCopia.observacion = this.registro.observacion = actividad.observacion;
                    }
                }
            }

            if (actividad.finalizadorapido !== undefined && actividad.finalizadorapido !== null && actividad.finalizadorapido) {
                this.rqMantenimiento.mdatos.rangoinferior = proc.cestadoproceso;
                this.rqMantenimiento.mdatos.rangosuperior = 6;
                this.rqMantenimiento.mdatos.finalizadorapidadpf = actividad.finalizadorapido;
                if (proc.cproducto == 1 && proc.cmodulo == 6) {
                    this.registro.coperacion = this.infoPlanificacion.actividadComponente.registro.coperacion;
                }
            }

            if (proc.monto) {
                this.mapDatosSimulacion(proc);
            }
            this.registro.actualizar = false;
            this.registro.esnuevo = true;
            this.registro.aniofabricacion = procCopia.aniofabricacion;
            this.registro.montogarantia = procCopia.montogarantia;
            this.registro.tipovehiculo = procCopia.tipovehiculo;
            this.registro.montodpf = procCopia.montodpf;
            this.registro.tasadpf = procCopia.tasadpf;
            procesosParsed.push(procCopia);
            this.actualizar();
            this.crearNuevo();
        });

        let procesoAgrupado = this.procesosAgrupados
            .find(proc => proc.pk.csolicitudproceso === procesoshijos[0].pk.csolicitudproceso);
        if (procesoAgrupado) {
            if (tipopersona === 'J') {
                procesoAgrupado.nombre = this.infoPlanificacion.obtenerNombrePersonaJuridica();
                procesoAgrupado.identificacion = this.infoPlanificacion.obtenerIdentificacionPersonaJuridica();
            } else {
                procesoAgrupado.nombre = this.infoPlanificacion.obtenerNombrePersona();
                procesoAgrupado.identificacion = this.infoPlanificacion.obtenerIdentificacionPersona();
            }
            procesoAgrupado.procesos = procesosParsed;
            if (!(actividad.finalizadorapido !== undefined && actividad.finalizadorapido !== null && actividad.finalizadorapido)) {
                this.procesosAgrupadosRuteo = [...this.procesosAgrupadosRuteo, procesoAgrupado];
            }
        } else {
            procesoAgrupado = this.procesosAgrupadosRuteo
                .find(proc => proc.pk.csolicitudproceso = procesoshijos[0].pk.csolicitudproceso);
            procesoAgrupado.procesos = procesosParsed;
        }

        if (changeState) {
            if (this.procesosAgrupadosChanged[procesoAgrupado.pk.csolicitudproceso]) {
                delete this.procesosAgrupadosChanged[procesoAgrupado.pk.csolicitudproceso];
            }
        } else {
            this.procesosAgrupadosChanged[procesoAgrupado.pk.csolicitudproceso] = procesoAgrupado;
            if (!(actividad.finalizadorapido !== undefined && actividad.finalizadorapido !== null && actividad.finalizadorapido)) {
                this.procesosAgrupadosRuteo = this.procesosAgrupadosRuteo.filter(proc => proc.pk.csolicitudproceso !== procesoAgrupado.pk.csolicitudproceso);
            }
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
        this.registro.escalculosobresaldo = procesohijo.escalculosobresaldo;
        this.registro.firmaconcodeudor = procesohijo.firmaconcodeudor;
    }

    public postCommit(): void {
        this.obtenerProcesos();
    }

    public cancelarPlanificacion(): void {
        this.mostrarDialogoPlanificacion = false;
        this.limpiarMensajes();
    }

    /**
     * Valida que requiera seleccionar el coperacion solo cuando sea un finalizado rápido con un producto DPF
     * @returns 
     */
    private validarCoperacion(): boolean {
        if (this.infoPlanificacion.validarOperacion()) {
            this.mostrarMensajeError("DEBE SELECCIONAR UNA OPERACION DE PLAZO FIJO");
            return true;
        }
        return false
    }
}