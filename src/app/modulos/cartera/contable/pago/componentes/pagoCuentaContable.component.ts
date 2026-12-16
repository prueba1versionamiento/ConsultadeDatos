import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '../../../../contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-pago-cuenta-contable',
    templateUrl: 'pagoCuentaContable.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent, LovCuentasContablesComponent],
})
export class PagoCuentaContableComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false })
    private lovOperacion: LovOperCarteraComponent;

    @ViewChild(LovCuentasContablesComponent, { static: false })
    private lovCuentas: LovCuentasContablesComponent;

    @ViewChild('valorpagar', { static: false }) valorpagar: ElementRef;

    public esPagoPorRubro = false;
    private lrubrospagar = [];
    public lrubrosvencidos = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'PAGOCUENTACONTABLE', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        if (this.tran === 12 || this.tran === 57) {
            this.esPagoPorRubro = true;
            this.mcampos.totalapagarrubros = 0;
        }
    }

    // Inicia CONSULTA *********************

    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.ccuenta)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA CONTABLE DE DEBITO REQUERIDA');
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.monto)) {
            this.mostrarMensajeError('MONTO A PAGAR REQUERIDO');
            return;
        }
        if (this.esPagoPorRubro && this.rqMantenimiento.monto > this.mcampos.totalapagarrubros) {
            this.mostrarMensajeError('MONTO MÁXIMO A PAGAR NO PUEDE EXEDER EL VALOR DE RUBROS A PAGAR');
            return;
        }
        if (!this.esPagoPorRubro && this.rqMantenimiento.monto > this.mcampos.valor) {
            this.mostrarMensajeError('MONTO MÁXIMO A PAGAR NO PUEDE EXEDER DEL VALOR ADEUDADO A LA FECHA');
            return;
        }

        if (this.tran === 55 || this.tran === 57) {
            this.rqMantenimiento.permitecobroenlegal = true;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.rqMantenimiento.lrubrospagar = this.lrubrospagar;
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.cpersona = resp.OPERACION[0].cpersona;
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.consultarDatosOperacion();
        this.mostrarLovCuentaContable();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltrosesp.cestatus = 'in (\'VIG\',\'VEN\',\'CAS\')';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion de cartera. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.consultarDatosOperacion();

        this.mostrarLovCuentaContable();
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovCuentaContable(): void {
        this.lovCuentas.mfiltros.movimiento = true;
        this.lovCuentas.showDialog(); // con true solo muestra cuentas de movimiento.
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovCuentaContableSelec(reg: any): void {
        this.rqMantenimiento.ccuenta = reg.registro.pk.ccuenta;
        this.mcampos.ncuenta = reg.registro.nombre;
        this.valorpagar.nativeElement.focus();
    }

    public consultarDatosOperacion() {
        this.consultaTotalVencido();
        if (this.esPagoPorRubro) {
            this.consultaValoresVencidosPorRubro();
        }
    }

    private consultaTotalVencido() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'SALDOVENCIDOCARTERA';
        rqConsulta.coperacion = this.mcampos.coperacion;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.valor = resp.SALDO[0].saldo;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public consultaValoresVencidosPorRubro() {
        this.mcampos.totalapagarrubros = 0;
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONSULTARUBROSVENCIDOSCARTERA';
        rqConsulta.coperacion = this.mcampos.coperacion;
        rqConsulta.valoresporcuota = false; // trae valores vencidos acumulados por csaldo.
        if (!this.estaVacio(this.mcampos.incluyepagoobligatorio)) {
            // consulta saldos de accruales de cuota en curso.
            rqConsulta.incluyepagoobligatorio = this.mcampos.incluyepagoobligatorio;
        }
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lrubrosvencidos = resp.RUBROS;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public actualizarRubrosPagados() {
        this.mcampos.totalapagarrubros = 0;
        this.lrubrospagar = [];
        for (const i in this.lrubrosvencidos) {
            if (this.lrubrosvencidos.hasOwnProperty(i)) {
                const reg = this.lrubrosvencidos[i];
                if (reg.pagar) {
                    this.mcampos.totalapagarrubros = this.mcampos.totalapagarrubros + reg.monto;
                    this.lrubrospagar.push({ csaldo: reg.csaldo, pagar: true })
                }
            }
        }
        this.mcampos.totalapagarrubros = parseFloat(this.mcampos.totalapagarrubros.toFixed(2));
        return this.mcampos.totalapagarrubros;
    }
}
