import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { LovOperacionVistaComponent } from '@cima/modulos/vista/lov/operacion/componentes/lov.operacionVista.component';
import { environment } from 'src/environments/environment';
import { ConsultaGenericaService } from '@cima/util/servicios/consultagenerica/consultaGenerica.service';
import { ConfigService } from '@cima/util/servicios/urlsdinamicas/config.service';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { SelectButtonModule } from 'primeng/selectbutton';

@Component({
    selector: 'app-estado-cuenta-offline',
    templateUrl: 'estadoCuentaOffline.html',
    standalone: true,
    imports: [SharedModule, JasperModule, SelectButtonModule, LovOperVistaComponent, LovOperacionVistaComponent]
})
export class EstadoCuentaOfflineComponent extends BaseComponent implements OnInit, AfterViewInit {
    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild(LovOperacionVistaComponent, { static: false })
    private lovOperacionVistaEstado: LovOperacionVistaComponent;

    @Input()
    muestraestadocta;

    @Input()
    muestratransacciondet;

    public total = 0;
    public ocultarreporte = false;

    public procesoreporte = false;
    public mostrarexcel = false;

    public mostrarreporte = false;

    //Se agrega variables para el control del rango entre las fechas desde y hasta
    fechaMaxima: Date | null = null;
    fechaInicioMin: Date | null = null;
    fechaInicioMax: Date | null = null;
    fechaFinMin: Date | null = null;
    fechaFinMax: Date | null = null;

    //Fecha por defecto para el rango de fechas
    fechaPorDefecto: Date = new Date();

    constructor(router: Router, appService: AppService, private readonly consultaGenericaService: ConsultaGenericaService, private readonly configService: ConfigService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false, false);
        this.componentehijo = this;

    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
        //this.mcampos.nummes = 1;
        this.consultar();
        this.consultarFechaOffline('TVISMOVIMIENTO');
    }

    ngAfterViewInit() {
    }

    consultar() {
        if (this.tran !== 642 && this.tran !== 644) {
            this.rqConsulta.CODIGOCONSULTA = 'RUBROSTRANSACCION';
            if (this.tran === 636) {
                this.tran = 601;
            }
            this.crearDtoConsulta();
            super.consultar();
        } else {
            this.ocultarreporte = true;
        }
    }
    validaGrabar() {
        if (this.mcampos.nummes > 3) {
            this.mostrarMensajeError('NÚMERO DE MESES NO PUEDE SER MAYOR A 3');
            return;
        }
        return super.validaGrabar();
    }
    grabar(): void {
        this.validaGrabar();
        if (this.mcampos != undefined && this.mcampos.coperacionvista != undefined) {
            if (!this.grabo) {
                this.jasper.nombreReporteJasper = '5/estado_cuenta.jasper';
                this.jasper.nombreArchivo = 'REPORTE_ESTADO_CUENTA';

                // Agregar parametros
                //this.jasper.parametros['coperacion'] = this.mcampos.coperacionvista;
                this.jasper.parametros.coperacion = this.mcampos.coperacionvista;
                this.jasper.parametros.numeromes = this.mcampos.nummes;
                if (this.tran == 601) {
                    if (this.mcampos != undefined && this.mcampos.coperacionestadocuenta != undefined) {
                        //this.jasper.parametros['coperacionestcuenta'] = this.mcampos.coperacionestadocuenta;
                        this.jasper.parametros.coperacion = this.mcampos.coperacionestadocuenta;
                    } else {
                        this.mostrarMensajeError("SELECCIONE UNA OPERACIÓN PARA EL ESTADO DE CUENTA");
                        return;
                    }
                }
                this.jasper.parametros.finicio = this.fechaToInteger(this.mcampos.camposfecha.finicio);
                this.jasper.parametros.ffin = this.fechaToInteger(this.mcampos.camposfecha.ffin);
                this.jasper.agregarparametrosgenerales();
                this.jasper.agregarParametrosCore();
                this.rqMantenimiento.mdatos['parametros'] = this.jasper.parametros;
                this.rqMantenimiento.mdatos['finicio'] = this.fechaToInteger(this.mcampos.camposfecha.finicio);
                this.rqMantenimiento.mdatos['ffin'] = this.fechaToInteger(this.mcampos.camposfecha.ffin);
                this.rqMantenimiento.RUBROS = super.getMantenimiento(1, true);
                this.rqMantenimiento.aplicareverso = false;
                this.rqMantenimiento.monto = this.total;
                this.crearDtoMantenimiento();
                this.lmantenimiento = []; // Encerar Mantenimiento
                super.grabar();
                this.procesoreporte = true;
                this.mostrarexcel = true;
            } else {
                this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
            }
        }
        else {
            this.mostrarMensajeError("OPERACIÓN REQUERIDA");
            this.procesoreporte = false;
            this.mostrarexcel = false;
        }
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        this.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    descargarReporte(): void {
        if (this.tran == 644) {
            if (this.jasper.bytesPdf == undefined || this.jasper.bytesPdf == null) {
                this.mostrarMensajeError("EJECUTE LA CONSULTA PARA VISUALIZAR EL REPORTE");
                return;
            }
        }
        this.jasper.mostrarVisorDialogo = true;
        // this.blobPdf = this.base64ToArrayBuffer(bytes);
        if (this.jasper.mostrarVisorDialogo) {
            this.jasper.mostrarDialogoGenerico = true;
        }
    }

    public postCommit(resp: any) {
        const bytes = resp['reportebyte'];
        if (resp.cod === 'OK' && bytes) {
            this.editable = false;
            this.jasper.mostrarpdf = true;
            this.jasper.bytesPdf = bytes;
            this.jasper.mostrarDialogoGenerico = true;
        }
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        this.jasper.mostrarpdf = false;
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
    */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.cpersona = resp.OPERACION.cpersona;
        this.rqMantenimiento.coperacion = resp.OPERACION.coperacionvista;

        if (this.tran != 642 && this.tran != 644)
            this.consultarCosto();
        else {
            this.editable = true;
        }
        if (this.tran == 601) {
            this.mostrarLovOperacionEstadoCuenta();
        }
    }

    public consultarCosto() {
        this.calculaComision(0);

    }

    public calculaComision(monto: number) {

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CALCULARCOMISIONES';
        rqConsulta.coperacion = this.mcampos.coperacionvista;
        rqConsulta.cpersona = this.rqMantenimiento.cpersona;
        rqConsulta.cconcepto = 21;
        rqConsulta.monto = monto;
        rqConsulta.cmoneda = this.rqMantenimiento.cmoneda;
        rqConsulta.rubro = 1;
        if (this.tran === 21) {
            rqConsulta.cconcepto = 8;
            rqConsulta.cmoneda = 'USD';
        }

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    const lrubrosresp = resp.RUBROS;
                    for (const i in this.lregistros) {
                        if (this.lregistros.hasOwnProperty(i)) {
                            const item = this.lregistros[i];
                            for (const j in lrubrosresp) {
                                if (lrubrosresp.hasOwnProperty(j)) {
                                    const itemresp = lrubrosresp[j];
                                    if (item.rubro === itemresp.rubro) {
                                        item.monto = itemresp.valor;
                                    }
                                }
                            }
                        }
                    }
                    this.sumaTotal();
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    public sumaTotal() {
        this.total = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (!this.estaVacio(item.monto) && !isNaN(item.monto) && (item.desabilitar)) {
                    this.total += parseFloat(item.monto);
                }
            }
        }
        this.total = parseFloat(this.total.toFixed(2));
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.coperacionvista = reg.registro.coperacion;

        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        this.rqMantenimiento.cpersona = reg.registro.mcampos.cpersona;
        if (this.tran != 642 && this.tran != 644)
            this.consultarCosto();
        else {
            this.editable = true;
        }
        if (this.tran == 602) {
            this.mostrarLovOperacionEstadoCuenta();
        }
    }

    mostrarLovOperacionEstadoCuenta() {
        if (this.rqMantenimiento != undefined && this.rqMantenimiento.cpersona != undefined) {
            this.lovOperacionVistaEstado.propietarioaoperacionrequerido = false;
            this.lovOperacionVistaEstado.mfiltros.cpersona = this.rqMantenimiento.cpersona;
            this.lovOperacionVistaEstado.mfiltrosigual.cpersona = this.rqMantenimiento.cpersona;
            this.lovOperacionVistaEstado.consultar();
            this.lovOperacionVistaEstado.showDialog();
        } else {
            this.mostrarMensajeError("SELECCIONE UNA CUENTA DE DÉBITO")
        }
    }
    fijarLovOperacionSelec(reg: any): void {

        this.mcampos.nombrecuenta = reg.registro.tipoproducto;
        this.mcampos.coperacionestadocuenta = reg.registro.coperacion;
    }

    public procesoDescargarDocumento(): void {

        if (this.mod == 5 && this.tran == 644) {
            this.jasper.generaReporteCore(this.mod, this.tran);
            this.mostrarexcel = true;
        }
    }

    consultarFechaOffline(codigoconsulta: string) {
        this.ejecutaConsulta(this.configService.getUrl('zima_offline_api') + `/migracion/obtener/tabla/${codigoconsulta}`, null, false);
    }

    ejecutaConsulta(url: string, params: any, loading: boolean) {
        this.consultaGenericaService.ejecutarConsultaGenericaGet(url, params, loading).subscribe({
            next: (resp: any) => {
                if (resp.cod != 'OK') {
                    return;
                }

                this.postQueryGenerico(resp);
            }
            ,
            error: (error: any) => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.inicializaFechas(null);
            }
        });
    }

    public postQueryGenerico(resp: any) {
        if (resp?.FOFFLINE) {
            this.inicializaFechas(resp.FOFFLINE);
        }
    }

    inicializaFechas(foffline: number) {
        const nMeses = 1;
        this.fechaMaxima = this.integerToDate(foffline);

        // Si no hay fecha máxima, desactivar calendarios y mostrar mensaje
        if (!this.fechaMaxima) {
            this.mostrarMensajeError('NO SE HA ENCONTRADO LA FECHA DE CORTE DE LOS REGISTROS FUERA DE LÍNEA');
            return;
        }

        // Crear una copia de la fechaMaxima y ajustar un mes antes
        const d = new Date(this.fechaMaxima);
        this.mcampos.finicio = new Date(d.getFullYear(), d.getMonth(), 1)

        // Crear otra copia de la fechaMaxima para la fecha final
        const m = new Date(this.fechaMaxima);
        this.mcampos.ffin = m;

        this.fechaPorDefecto = new Date(this.fechaMaxima);
        this.fechaPorDefecto.setMonth(this.fechaPorDefecto.getMonth() - nMeses);

        // Revalidar los rangos de fechas con la lógica
        this.validacionRangosFecha();
    }

    /**
     * Valida los rangos de fecha para las fechas "Desde" y "Hasta".
     */
    validacionRangosFecha() {
        const finicio = this.mcampos?.finicio;
        const ffin = this.mcampos?.ffin;

        if (finicio) {
            const fechaInicio = new Date(finicio);
            this.fechaPorDefecto = fechaInicio;

            // Se saca un mes Atras y un mes adelante
            const minFechaInicio = new Date(fechaInicio);
            minFechaInicio.setMonth(minFechaInicio.getMonth() - 1);

            const maxFechaInicio = new Date(fechaInicio);
            maxFechaInicio.setMonth(maxFechaInicio.getMonth() + 1);

            // Limitar la "Fecha Desde" para que nunca pase de la "fechaMaxima"
            const topeMaxFechaIncio = maxFechaInicio > this.fechaMaxima ? new Date(this.fechaMaxima) : maxFechaInicio;

            // Si hay una "Fecha Hasta", establecer como máximo de "Fecha Desde" esa fecha, si no, fin de mes
            this.fechaInicioMax = topeMaxFechaIncio;
            this.fechaInicioMin = minFechaInicio;

            //Se valida si se tiene un fecha fin
            if (!this.estaVacio(ffin)) {
                this.fechaInicioMax = new Date(ffin);
            }

            this.fechaFinMax = topeMaxFechaIncio;  // Limitar "Fecha Hasta" al máximo permitido
            this.fechaFinMin = fechaInicio;     // La mínima fecha "Hasta" es la fecha "Desde" seleccionada
        }

        if (ffin) {
            const fechaFin = new Date(ffin);
            this.fechaPorDefecto = fechaFin;

            // Se saca un mes Atras y un mes adelante
            const minFechaFin = new Date(fechaFin);
            minFechaFin.setMonth(minFechaFin.getMonth() - 1);

            const maxFechaFin = new Date(fechaFin);
            maxFechaFin.setMonth(maxFechaFin.getMonth() + 1);

            // Limitar la "Fecha Hasta" para que nunca pase de la "fechaMaxima"
            const topeMaxFechaFin = maxFechaFin > this.fechaMaxima ? new Date(this.fechaMaxima) : maxFechaFin;

            // Si hay una "Fecha Desde", usarla como mínimo de "Fecha Hasta"
            //this.fechaFinMin = finicio ? finicio : startOfMonth;
            this.fechaFinMin = minFechaFin;
            this.fechaFinMax = !this.estaVacio(finicio) && finicio < topeMaxFechaFin ? new Date(this.fechaFinMax) : topeMaxFechaFin;

            this.fechaInicioMin = minFechaFin;

            if (!this.estaVacio(finicio)) {
                this.fechaFinMin = new Date(finicio);
            }

            if (this.estaVacio(finicio)) {
                this.fechaInicioMax = ffin;
            }
        }
    }

    /**
     * Evento que se ejecuta cuando realiza una accion en una fecha del calendario.
     * @param date Campo de fecha a validar.
     * @returns Verdadero si el campo de fecha es nulo o está vacío, falso en caso contrario.
     */
    cambiosRangoFecha(event: Date) {
        this.fechaPorDefecto = new Date(this.fechaMaxima);

        // Si el campo de fecha es nulo o está vacío, limpiar las variables
        if (this.estaVacio(event) && this.estaVacio(this.mcampos?.finicio) && this.estaVacio(this.mcampos?.ffin)) {
            this.fechaInicioMin = null;
            this.fechaInicioMax = new Date(this.fechaMaxima);
            this.fechaFinMin = null;
            this.fechaFinMax = new Date(this.fechaMaxima);
            return;
        }

        // Validar nuevamente los rangos de fechas con las fechas actuales
        this.validacionRangosFecha();
    }

}
