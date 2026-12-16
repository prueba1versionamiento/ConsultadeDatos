import { SelectItem } from 'primeng/api';
import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ElementRef } from '@angular/core';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: "app-precancelacion-debito",
    templateUrl: "precancelacionDebito.html",
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent, ImprimirComponent, LovOperVistaComponent, LovCuentasContablesComponent, JasperModule],
})
export class PrecancelacionDebitoComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false })
    private lovOperacion: LovOperCarteraComponent;

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild(LovCuentasContablesComponent, { static: false })
    private lovCtaContable: LovCuentasContablesComponent;

    @ViewChild("valorpagar", { static: false }) valorpagar: ElementRef;

    @ViewChild("precancelacion", { static: false })
    public jasper: JasperComponent;

    @ViewChild("abonodebitocuenta", { static: false })
    public jasperdc: JasperComponent;

    @ViewChild("precancelaciondebitocuenta", { static: false })
    public jasperpdc: JasperComponent;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    public lfechas: SelectItem[] = [{ label: "...", value: null }];
    public ldatos: SelectItem[] = [{ label: '...', value: null }];

    public mostrarReporte = false;

    public controlDescargaReporte = false;

    public mostrarPasoaVigente = false;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "ABSTRACT",
            "PRECANCELACIONDEBITOCUENTA",
            false
        );
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        if (this.tran === 13 || this.tran === 17 || this.tran === 69) {
            this.rqMantenimiento.mantieneplazo = 1;
            this.mcampos.ctabla = 1;
        }
        if (this.tran === 65) {
            this.rqMantenimiento.permitecobrocastigados = true;
        }
    }

    ngAfterViewInit() {
        if (this.lovOperacionVista) {
            this.lovOperacionVista.buscarporcuenta = false;
            this.lovOperacionVista.buscarporlov = false;
        }
    }
    // Inicia CONSULTA *********************

    consultar() { }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) { }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeError("NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA");
            return;
        }
        if (this.tran == 17 || this.tran == 18) {
            if (this.estaVacio(this.rqMantenimiento.ccuenta)) {
                this.mostrarMensajeError("CUENTA CONTABLE REQUERIDA");
                return;
            }
        } else {
            if (this.estaVacio(this.rqMantenimiento.coperacionvista)) {
                this.mostrarMensajeError(
                    "NÚMERO DE CUENTA (OPERACIÓN) DE DEBITO REQUERIDA"
                );
                return;
            }
        }
        if (this.estaVacio(this.rqMantenimiento.monto)) {
            this.mostrarMensajeError("MONTO A PAGAR REQUERIDO");
            return;
        }
        if (this.tran === 13 || this.tran === 17 || this.tran === 69) {
            if (this.estaVacio(this.mcampos.finiciopagos)) {
                this.mostrarMensajeError("FECHA DE INICIO DE PAGOS REQUERIDA");
                return;
            }
            if (
                this.mcampos.ctabla === 2 &&
                this.estaVacio(this.rqMantenimiento.numerocuotas)
            ) {
                this.mostrarMensajeError(
                    "NUMERO DE CUOTAS A GENERAR TABLA DE AMORTIZACIÓN REQUERIDA"
                );
                return;
            }
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        if (this.tran === 13 || this.tran === 17 || this.tran === 69) {
            let a = this.mcampos.finiciopagos.replaceAll("-", "");
            a = parseInt(a);
            this.rqMantenimiento.finiciopagos = a;
        }

        if (this.tran === 69) {
            this.rqMantenimiento.permitecobroenlegal = true;
        }

        super.grabar({ multiplecommit: false });
    }

    validaGrabar() {
        return this.validaFiltrosConsulta();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.imprimir.ejecutar(resp, true);
        if (resp.cod == "OK") {
            this.mostrarPasoaVigente = false;
            this.mostrarReporte = true;
            if (this.tran == 8 || this.tran == 13) {
                this.controlDescargaReporte = true;
            }
        } else {
            this.mostrarPasoaVigente = true;
        }
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== "OK") {
            return;
        }
        this.mcampos.cpersona = resp.OPERACION[0].cpersona;
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.consultarDatosOperacion();
        this.lovOperacionVista.mcampos.identificacion = this.lovOperacion.mcampos.identificacion;
        this.lovOperacionVista.mcampos.cpersona = this.lovOperacion.mcampos.cpersona;
        this.lovOperacionVista.mcampos.npersona = this.lovOperacion.mcampos.npersona;

        if (this.tran == 17 || this.tran == 18) {
            this.mostrarLovCtaContable();
        } else {
            this.lovOperacionVista.mfiltrosesp.cestatus = "in ('ACT', 'INA') ";
            this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
            this.lovOperacionVista.consultar();
            this.lovOperacionVista.showDialog();
        }
        this.mostrarReporte = false;
        this.mostrarPasoaVigente = false;
        super.limpiarMensajes();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltrosesp.cestatus = "in ('VIG','VEN','CAS')";
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion de cartera. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.consultarDatosOperacion();

        if (this.tran == 17 || this.tran == 18) {
            this.mostrarLovCtaContable();
        } else {
            this.lovOperacionVista.mfiltrosesp.cestatus = "in ('ACT', 'INA') ";
            this.lovOperacionVista.mfiltros.cpersona =
                reg.registro.mcampos.cpersona;
            this.lovOperacionVista.mcampos.identificacion =
                reg.registro.mcampos.identificacion;
            this.lovOperacionVista.mcampos.cpersona =
                reg.registro.mcampos.cpersona;
            this.lovOperacionVista.mcampos.npersona =
                reg.registro.mcampos.npersona;
            this.lovOperacionVista.consultar();
            this.lovOperacionVista.showDialog();
        }
        this.mostrarReporte = false;
        this.mostrarPasoaVigente = false;
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== "OK") {
            return;
        }
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        this.mcampos.cmonedavista = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacionvista = this.mcampos.coperacionvista;
        this.valorpagar.nativeElement.focus();
        this.mostrarReporte = false;
    }

    /**Muestra lov de operaciones a la vista. */
    mostrarLovOperacionVista(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeInfo("SELECCIONE UN CLIENTE");
            return;
        }
        this.lovOperacionVista.mfiltrosesp.cestatus = "in ('ACT', 'INA') ";
        this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
        this.lovOperacionVista.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos.coperacionvista = reg.registro.coperacion;

        this.mcampos.cmonedavista = reg.registro.cmoneda;
        this.rqMantenimiento.coperacionvista = reg.registro.coperacion;
        this.valorpagar.nativeElement.focus();
        this.mostrarReporte = false;
        this.mostrarPasoaVigente = false;
    }

    mostrarLovCtaContable() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeInfo("SELECCIONE UN CLIENTE");
            return;
        }
        this.lovCtaContable.mfiltros.movimiento = true;
        if (!this.lovCtaContable.consulto) {
            this.lovCtaContable.consultar();
        }
        this.lovCtaContable.showDialog();
    }

    fijarLovCtaContable(reg: any): void {
        this.rqMantenimiento.ccuenta = reg.registro.pk.ccuenta;
        this.mcampos.ncuenta = reg.registro.nombre;
    }

    public consultarDatosOperacion() {
        if (this.tran === 8 || this.tran === 18 || this.tran === 65) {
            this.consultaPrecancelacion();
        }
        if (this.tran === 13 || this.tran === 17 || this.tran === 69) {
            this.consultaPagoExtraordianrio();
        }
    }

    private consultaPrecancelacion() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = "SALDOPRECANCELACIONCARTERA";
        rqConsulta.coperacion = this.mcampos.coperacion;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.valor = resp.SALDO[0].saldo;
                    this.valorpagar.nativeElement.focus();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public consultaPagoExtraordianrio() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = "SALDOALAFECHACARTERA";
        rqConsulta.coperacion = this.mcampos.coperacion;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lfechas = [{ label: "...", value: null }];
                    this.mcampos.ctabla = resp.CTABLA;
                    this.mcampos.valor = resp.SALDO[0].saldo;
                    this.mcampos.valorcuota = resp.OPERACION[0].valorcuota;
                    this.mcampos.fvenultcuota = resp.FVENLTIMACUOTA;
                    this.mcampos.fvenproximacuota = resp.FVENPROXIMACUOTA;

                    if (!this.estaVacio(resp.FVENPROXIMACUOTA)) {
                        this.lfechas.push({
                            label: resp.FVENPROXIMACUOTA,
                            value: resp.FVENPROXIMACUOTA,
                        });
                    }
                    if (!this.estaVacio(resp.FVENCIMIENTOCUOTASIG)) {
                        this.lfechas.push({
                            label: resp.FVENCIMIENTOCUOTASIG,
                            value: resp.FVENCIMIENTOCUOTASIG,
                        });
                    }

                    if (this.tran === 13 || this.tran === 17 || this.tran === 69) {
                        this.mcampos.finiciopagos = this.lfechas[1].value;
                    }

                    if (resp.CTABLA === 1) {
                        this.rqMantenimiento.valorcuota = this.mcampos.valorcuota;
                        this.rqMantenimiento.mantieneplazo = 0;
                    }
                },
                (error) => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            );
    }

    /**Fija el valor de la cuota por defecto. */
    public actualizaValorCuota() {
        this.rqMantenimiento.valorcuota = null;
        if (this.rqMantenimiento.mantieneplazo === "0") {
            this.rqMantenimiento.valorcuota = this.mcampos.valorcuota;
        }
    }

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = "7/solicitud_precancelacion.jasper";
        this.jasper.nombreArchivo = "SOLICITUD_PRECANCELACION";

        // Agregar parametros
        if (this.estaVacio(this.mcampos.coperacion)) {
            return this.mostrarMensajeInfo(
                "FALTA SELECCIONAR OPERACION DE CARTERA"
            );
        }
        if (this.estaVacio(this.mcampos.coperacionvista)) {
            return this.mostrarMensajeInfo("FALTA SELECCIONAR CUENTA");
        }
        if (this.estaVacio(this.rqMantenimiento.monto)) {
            return this.mostrarMensajeInfo("FALTA INGRESAR VALOR A PAGAR");
        }
        this.jasper.parametros.coperacion = this.mcampos.coperacion;
        this.jasper.parametros.ncuenta = this.mcampos.coperacionvista;
        this.jasper.parametros.monto = this.rqMantenimiento.monto.toString();

        this.jasper.generaReporteCore();
    }

    public descargarReporteAbonoDebitoCuenta() {
        if (!this.controlDescargaReporte) {
            this.mostrarMensajeError("SE REQUIERE GRABAR LA TRANSACCIÓN PARA GENERAR EL REPORTE");
            return;
        }
        this.jasperdc.nombreReporteJasper = '7/abonodebitocuenta.jasper';
        this.jasperdc.nombreArchivo = 'SOLICITUD_Abono_debito_cuenta';

        this.jasperdc.parametros.fechaemision = this.appService.dtoServicios.mradicacion['fcontable'];
        this.jasperdc.parametros.sucursalemision = this.appService.dtoServicios.mradicacion['csucursal'].toString();
        this.jasperdc.parametros.nompersona = this.lovOperacionVista.mcampos.npersona;
        this.jasperdc.parametros.cedula = this.lovOperacionVista.mcampos.identificacion;
        this.jasperdc.parametros.numoperacion = this.mcampos.coperacion;
        this.jasperdc.parametros.valorpagar = this.rqMantenimiento.monto.toString();
        this.jasperdc.parametros.reestructuracion = this.rqMantenimiento.mantieneplazo.toString();
        this.jasperdc.parametros.codpersona = this.mcampos.cpersona;
        this.jasperdc.parametros.coperacionvista = this.rqMantenimiento.coperacionvista;
        this.jasperdc.generaReporteCore();
    }

    public descargarReportePrecancelacionDebito() {
        if (!this.controlDescargaReporte) {
            this.mostrarMensajeError("SE REQUIERE GRABAR LA TRANSACCIÓN PARA GENERAR EL REPORTE");
            return;
        }
        this.jasperpdc.nombreReporteJasper = '7/precancelaciondebitocuenta.jasper';
        this.jasperpdc.nombreArchivo = 'SOLICITUD_precancelacion_debito_cuenta';

        this.jasperpdc.parametros.fechaemision = this.appService.dtoServicios.mradicacion['fcontable'];
        this.jasperpdc.parametros.sucursalemision = this.appService.dtoServicios.mradicacion['csucursal'].toString();
        this.jasperpdc.parametros.nompersona = this.lovOperacionVista.mcampos.npersona;
        this.jasperpdc.parametros.cedula = this.lovOperacionVista.mcampos.identificacion;
        this.jasperpdc.parametros.numoperacion = this.mcampos.coperacion;
        this.jasperpdc.parametros.valorpagar = this.rqMantenimiento.monto.toString();
        this.jasperpdc.parametros.codpersona = this.mcampos.cpersona;
        this.jasperpdc.parametros.coperacionvista = this.rqMantenimiento.coperacionvista;
        this.jasperpdc.generaReporteCore();
    }



    public ejecutarTransaccion() {
        //mensajes de error validaciones de datos

        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeError("NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA");
            return;
        }

        const metadataMantenimiento: any = new Object();
        metadataMantenimiento.CODMODULOORIGEN = this.mod;
        metadataMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        metadataMantenimiento.cmodulo = 7;
        metadataMantenimiento.ctransaccion = 68;
        metadataMantenimiento.coperacion = this.mcampos.coperacion;

        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true }); // solo presenta errores.
                if (resp.cod == 'OK') {
                    this.mostrarPasoaVigente = false;
                }
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.mostrarPasoaVigente = true;
            }
        );
    }


}
