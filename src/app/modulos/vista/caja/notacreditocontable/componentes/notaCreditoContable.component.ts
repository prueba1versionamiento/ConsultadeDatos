import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperacionVistaComponent } from '../../../lov/operacion/componentes/lov.operacionVista.component';
import { LovConceptoComponent } from '../../../../monetario/lov/concepto/componentes/lov.concepto.component';
import { LovCuentasContablesComponent } from '../../../../contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-nota-credito-contable',
    templateUrl: 'notaCreditoContable.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovOperacionVistaComponent, LovConceptoComponent,
        LovCuentasContablesComponent, JasperModule]
})
export class NotaCreditoContableComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('reporte', { static: false })
    public jasper: JasperComponent;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovOperacionVistaComponent, { static: false })
    private lovOperacionVista: LovOperacionVistaComponent;

    @ViewChild(LovConceptoComponent, { static: false })
    private lovConcepto: LovConceptoComponent;

    @ViewChild(LovCuentasContablesComponent, { static: false })
    private lovCuentas: LovCuentasContablesComponent;

    @ViewChild('lavado', { static: false })
    public lavado: JasperComponent;

    public controllavado = false;
    public licitudfondos = false;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public total = 0;

    public mensaje = null;

    public esNotaDebito = true;

    public esTransaccionBancos = false;

    public valoracumulado = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.esNotaDebito = true;
        this.esTransaccionBancos = false;
        if (this.tran === 54 || this.tran === 57) {
            // si es nota de credito cuenta contable.
            this.esNotaDebito = false;
        }
        if (this.tran === 57 || this.tran === 58) {
            // si es nota debito o credito a bancos.
            this.esTransaccionBancos = true;
        }
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.optlock = 0;
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'RUBROSTRANSACCION';
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /** Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.total <= 0) {
            this.mostrarMensajeError('EL MONTO DEBE SER MAYOR A CERO');
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.codigocontable)) {
            this.mostrarMensajeError('CÓDIGO CONTABLE REQUERIDO');
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.documento)) {
            this.mostrarMensajeError('NÚMERO DE DOCUMENTO REQUERIDO');
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.comentario) && this.estaVacio(this.mcampos.cconcepto)) {
            this.mostrarMensajeError('COMENTARIO O CONCEPTO REQUERIDO');
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.csucursalorigen)) {
            this.mostrarMensajeError('INGRESE SUCURSAL ORIGEN');
            return;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento

        this.rqMantenimiento.monto = this.total;
        this.rqMantenimiento.montointersucursal = this.total;
        this.crearDtoMantenimiento();
        if (this.controllavado) {
            this.rqMantenimiento.licitudfondos = this.licitudfondos;
            this.rqMantenimiento.valorefectivo = (this.total + this.valoracumulado).toString();
            this.rqMantenimiento.valorcheque = "0";
            this.rqMantenimiento.tipotransaccion = 1;
            this.rqMantenimiento.mismoduenio = true;
            this.rqMantenimiento.observacionlicitud = "Concepto de credito: " + this.mcampos.cconcepto + "|" + this.mcampos.nconcepto + ", Documento: " + this.rqMantenimiento.documento + ", Comentario: " + this.rqMantenimiento.comentario
            this.rqMantenimiento.cpersona = this.mcampos.cpersona;
            this.rqMantenimiento.cpersona = this.mcampos.cpersona;

        }
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.mensaje = resp.mensaje;
        }
        if (!this.estaVacio(resp.controllavado) && resp.controllavado) {
            this.controllavado = resp.controllavado;

            if (typeof (resp.montoAcumulado) != "undefined") {
                this.valoracumulado = resp.montoAcumulado - this.total;
            }
        }
    }

    public consultarDatosOperacion() {
        this.mcampos.npersona = null;
        this.mcampos.cpersona = null;
        this.mcampos.cmoneda = null;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'OPERACIONVISTACAJA';
        rqConsulta.coperacion = this.mcampos.coperacionvista;
        if (this.esTransaccionBancos) {
            rqConsulta.csucursalTransaccion = this.rqMantenimiento.csucursalorigen;
        }

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.npersona = resp.OPERACION.n_persona;
                    this.mcampos.cpersona = resp.OPERACION.cpersona;
                    this.mcampos.identificacion = resp.OPERACION.identificacion;
                    this.mcampos.cmoneda = resp.OPERACION.cmoneda;
                    this.mcampos.ncuentavista = resp.OPERACION.ncuentavista;

                    this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
                    this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;

                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }


    /** Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    /** Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.lovOperacionVista.mfiltros.cestatus = 'ACT';
            this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
            if (this.esTransaccionBancos) {
                this.lovOperacionVista.mfiltros.cproducto = 2;
            }
            this.lovOperacionVista.consultar();
            this.lovOperacionVista.showDialog();
        }
    }

    /** Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
        if (this.esTransaccionBancos) {
            // this.lovOperacionVista.mfiltros.cproducto = 2;
            this.lovOperacionVista.mfiltros.cpersona = 0;
            //Se agrega filtro para la sucursal
            this.lovOperacionVista.mfiltros.csucursal = this.rqMantenimiento.csucursalorigen;
        }
        if (!this.esTransaccionBancos && this.mcampos.cpersona === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }

        if (!this.esTransaccionBancos && this.rqMantenimiento.csucursalorigen === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UNA SUCURSAL');
            return;
        }

        this.lovOperacionVista.consultar();
        this.lovOperacionVista.showDialog();
    }

    /** Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.coperacionvista = reg.registro.coperacion;
        this.mcampos.ncuentavista = reg.registro.nombre;

        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
    }

    /** Muestra lov de personas */
    mostrarLovConcepto(): void {
        this.lovConcepto.consultar();
        this.lovConcepto.showDialog();
    }

    /** Retorno de lov de personas. */
    fijarLovConceptoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cconcepto = reg.registro.cconcepto;
            this.mcampos.nconcepto = reg.registro.nombre;
            this.mfiltros.cconcepto = reg.registro.cconcepto;
            this.rqConsulta.cconcepto = reg.registro.cconcepto;
            this.rqMantenimiento.cconcepto = reg.registro.cconcepto;
            this.consultar();
        }
    }

    /** Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovCuentaContable(): void {
        if (!this.esTransaccionBancos) {
            //this.lovCuentas.mfiltros.pk_ccuenta = '1103%';

        }
        // if (this.esTransaccionBancos) {
        this.lovCuentas.mfiltrosesp = {
            "t.pk.ccuenta": " < '6' and t.pk.ccuenta not like '1103%'"
        };
        //}
        this.lovCuentas.mfiltros.movimiento = true;
        this.lovCuentas.consultar();
        this.lovCuentas.showDialog(); // con true solo muestra cuentas de movimiento.
    }

    /** Retorno de lov de operacion de vista. */
    fijarLovCuentaContableSelec(reg: any): void {
        this.rqMantenimiento.codigocontable = reg.registro.pk.ccuenta;
        this.mcampos.ncuenta = reg.registro.pk.ccuenta + ' - ' + reg.registro.nombre;
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenarSucursal, 'pk.csucursal', this.componentehijo, false);

        this.ejecutarConsultaCatalogos();
    }

    public llenarSucursal(pLista: any, pListaResp, campopk, agregaRegistroVacio = false, componente = null): any {
        componente.llenaListaCatalogo(pLista, pListaResp, 'pk.csucursal', agregaRegistroVacio, componente);
        //componente.rqMantenimiento.csucursalorigen = pLista[0].value;
    }

    public sumaTotal() {
        this.total = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !isNaN(item.monto)) {
                    this.total += parseFloat(item.monto);
                }
            }
        }
        this.total = parseFloat(this.total.toFixed(2));
    }

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '5/notacreditodebito_indv.jasper';
        if (this.esNotaDebito) {
            this.jasper.nombreArchivo = 'REPORTE-NOTA-DEBITO-CONTABLE-INDIVIDUAL';
        } else {
            this.jasper.nombreArchivo = 'REPORTE-NOTA-CREDITO-CONTABLE-INDIVIDUAL';
        }


        this.jasper.parametros.nreporte = this.titulo;
        this.jasper.parametros.mensaje = this.mensaje;
        if (this.tran === 50 || this.tran === 56 || this.tran === 58) {
            this.jasper.parametros.debito = 1;
        } else {
            this.jasper.parametros.debito = 0;
        }

        this.jasper.generaReporteCore();
    }

    descargarReporteLavado(): void {
        this.lavado.nombreReporteJasper = '5/licitud_fondos.jasper';
        this.lavado.nombreArchivo = 'LICITUD_FONDOS_' + this.mfiltros.coperacion;

        // Agregar parametros
        this.lavado.parametros.coperacion = this.mcampos.coperacionvista;
        this.lavado.parametros.cmoneda = this.mcampos.cmoneda;
        this.lavado.parametros.efectivo = (this.total + this.valoracumulado).toString();
        this.lavado.parametros.cheque = "0";
        this.lavado.parametros.mismodepositante = this.estaVacio(this.mcampos.mismodepositante) ? false : this.mcampos.mismodepositante;

        this.lavado.parametros.tipoidentificaciontitular = this.mcampos.tipoidentificacion;
        this.lavado.parametros.identificaciontitular = this.mcampos.identificacion;
        this.lavado.parametros.npersonatitular = this.mcampos.npersona;

        this.lavado.parametros.tipoidentificaciontercero = this.rqMantenimiento.tipoidentipersonatran;
        this.lavado.parametros.identificaciontercero = this.rqMantenimiento.identipersonatran;
        this.lavado.parametros.npersonatercero = this.rqMantenimiento.nombrepersonatran;

        this.lavado.generaReporteCore();
    }

}
