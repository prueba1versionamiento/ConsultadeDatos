import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { LovOperacionVistaComponent } from '@cima/modulos/vista/lov/operacion/componentes/lov.operacionVista.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { environment } from 'src/environments/environment';
import { ImprimirComponent } from '../../../../../util/componentes/imprimircaja/componentes/imprimir.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-cierre',
    templateUrl: 'cierre.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, LovOperacionVistaComponent, JasperModule, LovCuentasContablesComponent, ImprimirComponent],
})
export class CierreComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild(LovOperacionVistaComponent, { static: false })
    private lovOperacionCredito: LovOperacionVistaComponent;

    @ViewChild(LovCuentasContablesComponent, { static: false })
    private lovCuentas: LovCuentasContablesComponent;

    @ViewChild('jasper', { static: false })
    public jasper: JasperComponent;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    public saldocierre = 0;
    public montocierre = 0
    public penalidadCuentaAcumulacion = false;
    public aplicarpenalidad = false;

    public cproducto = 0;
    public ctipoproducto = 0;

    public lcausalcierre: SelectItem[] = [{ label: '...', value: null }];
    public lbancos: SelectItem[] = [{ label: '...', value: null }];
    public lcuentasbancototal: SelectItem[] = [{ label: '...', value: null }];
    public lcuentasbanco: SelectItem[] = [{ label: '...', value: null }];

    public mensaje = "";

    public tipoRetiroSeleccionado = "C";

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'ABSTRACT', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.consultar();
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    actualizar() {
        super.actualizar();
    }

    // Inicia CONSULTA *********************
    consultar() {

    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        const objresp = resp['VISTA'];
        if (objresp !== undefined) {
            this.mcampos.npersona = objresp.nombre;
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.rqMantenimiento.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) A CERRAR REQUERIDA');
            return;
        }
        if (this.tran === 75 && this.estaVacio(this.rqMantenimiento.coperacioncredito)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) A ACREDITAR LOS FONDOS REQUERIDA');
            return;
        }
        if (this.tran === 75 && this.rqMantenimiento.coperacion === this.rqMantenimiento.coperacioncredito) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) A ACREDITAR LOS FONDOS TIENE QUE SER DIFERENTE A LA OPERACÓN A CERRAR');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.penalidad = 0;
        this.rqMantenimiento.monto = this.montocierre;
        this.rqMantenimiento.permitemontocero = 'Y';
        if (this.aplicarpenalidad) {
            this.rqMantenimiento.penalidad = this.mcampos.penalidad;
        }
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.mostrarMensajeSuccess("TRANSACCIÓN REALIZADA CORRECTAMENTE");
            this.mensaje = resp.mensaje;
            this.imprimir.ejecutar(resp, true, false, this.tran == 53 ? true : false);
        }
    }

    public calcularPenalidad() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'PENALIDADCUENTAACUMULACION';
        rqConsulta.coperacion = this.mcampos.coperacionvista;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.penalidad = resp.penalidad;
                    this.mcampos.penalidadcalculada = resp.penalidad;
                    this.montocierre = this.saldocierre - this.mcampos.penalidad;
                    this.montocierre = parseFloat(this.montocierre.toFixed(2));

                    this.mcampos.interesesacumpagados = 0;
                    if (!this.estaVacio(resp.interesesacumpagados)) {
                        this.mcampos.interesesacumpagados = resp.interesesacumpagados;
                    }
                    if (!this.estaVacio(this.mcampos.penalidad) && this.mcampos.penalidad > 0) {
                        this.aplicarpenalidad = true;
                    }
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public consultarDatosOperacion() {
        this.mcampos.npersona = null;
        this.mcampos.cpersona = null;
        this.mcampos.cmoneda = null;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'OPERACIONVISTACAJA';
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.npersona = resp.OPERACION.n_persona;
                    this.mcampos.cpersona = resp.OPERACION.cpersona;
                    this.mcampos.cmoneda = resp.OPERACION.cmoneda;
                    this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
                    this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;
                    this.consultaSaldoCierre();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;
        this.consultaSaldoCierre();
    }


    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.coperacionvista = reg.registro.coperacion;
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;

        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        this.cproducto = reg.registro.cp;
        this.ctipoproducto = reg.registro.ctp;

        if (this.tran === 75) {
            this.rqMantenimiento.coperaciondebito = reg.registro.coperacion;
        }
        this.consultaSaldoCierre();
    }

    mostrarLovOperacionVistaCre(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            super.mostrarMensajeError('SELECCIONE LA CUENTA A CERRAR');
            return;
        }
        this.lovOperacionCredito.mfiltros.cpersona = this.mcampos.cpersona;
        this.lovOperacionCredito.mfiltros.cestatus = 'ACT';
        this.lovOperacionCredito.consultar();
        this.lovOperacionCredito.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelecCre(reg: any): void {
        this.mcampos.cmonedacre = reg.registro.cmoneda;
        this.mcampos.coperacioncredito = reg.registro.coperacion;
        this.rqMantenimiento.coperacioncredito = reg.registro.coperacion;
    }

    /** Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovCuentaContable(): void {
        this.lovCuentas.mfiltros.movimiento = true;
        this.lovCuentas.consultar();
        this.lovCuentas.showDialog(); // con true solo muestra cuentas de movimiento.
    }

    /** Retorno de lov de operacion de vista. */
    fijarLovCuentaContableSelec(reg: any): void {
        this.rqMantenimiento.codigocontable = reg.registro.pk.ccuenta;
        this.mcampos.ncuenta = reg.registro.pk.ccuenta + ' - ' + reg.registro.nombre;
    }

    consultarPersona() {
        if (this.estaVacio(this.rqMantenimiento.coperacion)) {
            this.mcampos.npersona = null;
            return;
        }
        this.lconsulta = [];
        this.encerarConsulta();
        this.rqConsulta.mdatos = {};
        const mfiltrosoperacion = {};
        mfiltrosoperacion['pk'] = this.rqMantenimiento.coperacion;

        const consulta = super.crearConsulta('TvisOperacion', 'N', 't.nombre', mfiltrosoperacion, null);
        this.addConsultaPorAlias('VISTA', consulta);
        super.consultar();
    }

    public consultaSaldoCierre() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'SALDO-CIERRE';
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.saldocierre = resp.efectivo;
                    this.montocierre = this.saldocierre;
                    this.penalidadCuentaAcumulacion = false;
                    if (!this.estaVacio(resp.penalidadCuentaAcumulacion)) {
                        this.penalidadCuentaAcumulacion = resp.penalidadCuentaAcumulacion;
                    }
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    consultarCatalogos(): any {
        // Consulta bancos en los retiros en cheque
        this.limpiarMensajes();
        this.lconsulta = [];
        this.rqConsulta.CODIGOCONSULTA = null;

        if (this.tran === 55) { // solo consulta transacciones que emiten cheque
            const mfiltroactivo: any = { activo: 1 };
            const consBancos = super.crearConsulta('TcajBanco', 'Y', 't.nombre', mfiltroactivo, {});
            consBancos.cantidad = 100;
            this.addConsultaPorAlias('BANCOS', consBancos);

            const consCuentasBancos = super.crearConsulta('TcajBancoCuentas', 'Y', 'pk.numerocuenta', mfiltroactivo, {});
            consCuentasBancos.cantidad = 100;
            this.addConsultaPorAlias('CUENTASBANCO', consCuentasBancos);
        }
        if (this.tran === 75 || this.tran === 53) {
            this.mfiltrosigual.ccausalcierre = `!= 2`;
        }
        const consCausal = super.crearConsulta('TvisCausalCierre', 'Y', 't.pk', {}, this.mfiltrosigual);

        this.addConsultaPorAlias('CAUSAL', consCausal);

        this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.limpiarMensajes();
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    this.manejaRespuestaBancos(resp);
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }


    /**Manejo respuesta de consulta de catalogos. */
    private manejaRespuestaBancos(resp: any) {
        if (resp.cod === 'OK') {
            if (this.tran === 55) { // solo consulta transacciones que emiten cheque
                this.llenaListaCatalogo(this.lbancos, resp.BANCOS);
                this.lcuentasbancototal = resp.CUENTASBANCO;
            }
            this.llenaListaCatalogo(this.lcausalcierre, resp.CAUSAL, 'pk', false);
            if (resp.CAUSAL !== null) {
                this.rqMantenimiento.ccausalcierre = this.lcausalcierre[0].value;
            }
        }
    }

    public filtrarCuentasBanco(cbanco: any) {
        this.lcuentasbanco = [];
        this.lcuentasbanco.push({ label: '...', value: null });
        for (const i in this.lcuentasbancototal) {
            if (this.lcuentasbancototal.hasOwnProperty(i)) {
                const reg: any = this.lcuentasbancototal[i];
                if (reg !== undefined && reg.pk.cbanco === Number(cbanco)) {
                    this.lcuentasbanco.push({ label: reg.pk.numerocuenta, value: reg.pk.numerocuenta });
                }
            }
        }
    }

    public actualizarMontoCierre() {
        if (this.aplicarpenalidad) {
            this.mcampos.penalidad = this.mcampos.penalidadcalculada;
            this.montocierre = this.saldocierre - this.mcampos.penalidad;
        } else {
            this.montocierre = this.saldocierre;
            this.mcampos.penalidad = 0;
        }
    }

    public descargarReporte() {

        this.jasper.nombreReporteJasper = '5/DocumentoNC-ND.jasper';
        this.jasper.nombreArchivo = 'Documento Credito - Debito';
        this.jasper.parametros.eslegal = true;

        // Agregar parametros
        this.jasper.parametros.mensaje = this.mensaje;
        this.jasper.generaReporteCore();
    }

    public descargarSolicitud() {

        this.jasper.nombreReporteJasper = '5/solicitudcierrecuenta.jasper';
        this.jasper.nombreArchivo = 'SOLICITUD_CIERRE_CUENTA_' + this.mcampos.coperacionvista;
        this.jasper.parametros.coperacion = this.mcampos.coperacionvista.toString();

        // Agregar parametros
        this.jasper.parametros.mensaje = this.mensaje;
        this.jasper.generaReporteCore();
    }

}
