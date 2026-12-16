import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovSaldoComponent } from '../../../../monetario/lov/saldo/componentes/lov.saldo.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-ingresocxc',
    templateUrl: 'ingresocxc.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent, LovSaldoComponent],
})
export class IngresocxcComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false })
    private lovOperacion: LovOperCarteraComponent;

    @ViewChild(LovSaldoComponent, { static: false })
    private lovsaldo: LovSaldoComponent;

    @ViewChild(LovCuentasContablesComponent, { static: false })
    private lovCta: LovCuentasContablesComponent;


    public valorcuota = 0;
    public diasvencido = 0;
    public ldefinicioncxc: any = [];
    public lcobextrajudicialtotal: any = [];
    public lregcobextrajud: any = [];
    public lconceptocxc: SelectItem[] = [{ label: '...', value: null }];
    public displayCobExtra = false;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'INGRESOCUENTAPORCOBRAR', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }

    crearNuevo() {
        //
    }

    actualizar() {
        //
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        //
    }

    public selectRegistro(registro: any) {
        //
    }

    // Inicia CONSULTA *********************
    consultar() {
        //    this.crearDtoConsulta();
        //    super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
    }

    private fijarFiltrosConsulta() {

    }

    validaFiltrosConsulta(): boolean {
        return this.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.postQuery(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.mcampos.monto)) {
            super.mostrarMensajeError('MONTO REQUERIDO');
            return;
        }
        if (!this.estaVacio(this.mcampos.numcuotascxc) && this.mcampos.numcuotascxc == 0) {
            super.mostrarMensajeError('NÚMERO DE CUOTAS TIENE QUE SER MAYOR A CERO');
            return;
        }
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.rqMantenimiento.cmoneda = this.mcampos.cmoneda;
        this.rqMantenimiento.monto = this.mcampos.monto;
        if (this.tran === 140) {
            this.rqMantenimiento.csaldo = 'GASTO-JUD-71';
            this.rqMantenimiento.cconceptocxc = this.mcampos.cconceptocxc;
        }
        if (this.tran === 142) {
            this.rqMantenimiento.csaldo = 'CXC-INT-71';
            this.rqMantenimiento.cconceptocxc = this.mcampos.cconceptocxc;
            this.rqMantenimiento.numcuotascxc = this.mcampos.numcuotascxc;
            this.rqMantenimiento.distribuirencuotaspendientes = true;
        }
        if (this.tran === 141) {
            if (this.mcampos.monto + this.mcampos.ingresado > this.mcampos.tarifa) {
                super.mostrarMensajeError('MONTO TOTAL DE LA COBRANZA EXTRAJUDICIAL NO PUEDE SER MAYOR A LA TARIFA MÁXIMA');
                return;
            }
            this.rqMantenimiento.cservicio = this.mcampos.csaldo; // tiene que ir el codigo de tarifario.
        }

        super.grabar({ multiplecommit: false });
    }

    validaGrabar() {
        if (!super.validaFiltrosConsulta('LLENAR LOS CAMPOS REQUERIDOS')) {
            return;
        }
        return super.validaGrabar();
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

        if (this.tran == 140 && resp.cod === 'CAR-0114') {
            this.confirmationService.confirm({
                message: resp.msgusu + '<br/><br/> SOLICITAR REVISIÓN ?',
                header: 'Confirmación',
                acceptLabel: 'Sí',
                rejectLabel: 'No',
                acceptIcon: 'pi pi-check',
                rejectIcon: 'pi pi-times',
                accept: () => {
                    this.registrarSolicitudCobroJudicial();
                }
            });
        }
    }

    registrarSolicitudCobroJudicial(): void {
        this.lmantenimiento = [];

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 7;
        this.rqMantenimiento.ctransaccion = 139;
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.rqMantenimiento.cmoneda = this.mcampos.cmoneda;
        this.rqMantenimiento.monto = this.mcampos.monto;
        this.rqMantenimiento.csaldo = 'GASTO-JUD-71';
        this.rqMantenimiento.cconceptocxc = this.mcampos.cconceptocxc;

        super.grabar();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.nombre = reg.registro.nombre;

            this.lovOperacion.mfiltrosesp.cestatus = 'in (\'VIG\',\'VEN\',\'CAS\')';
            this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
            this.lovOperacion.consultar();
            this.lovOperacion.showDialog();
        }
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
        this.valorcuota = resp.OPERACION[0].valorcuota;

        this.consultarValorCuotaDiasVencido();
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

        this.consultarValorCuotaDiasVencido();
    }

    mostrarLovSFM() {
        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE OPERACIÓN DE CARTERA REQUERIDA');
            return;
        }
        const dias = this.diasvencido;
        this.lregcobextrajud = [];
        for (const i in this.lcobextrajudicialtotal) {
            if (this.lcobextrajudicialtotal.hasOwnProperty(i)) {
                const reg: any = this.lcobextrajudicialtotal[i];
                if (reg !== undefined && dias < reg.diasvencidodesde || dias > reg.diasvencidohasta) {
                    continue;
                }
                if (this.valorcuota > 0 && (this.valorcuota < reg.valorcuotadesde || this.valorcuota > reg.valorcuotahasta)) {
                    continue;
                }
                this.lregcobextrajud.push(reg);
            }
        }
        this.displayCobExtra = true;
    }


    /**Retorno de lov de saldo. */
    fijarLovSaldoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nsaldo = reg.registro.nombre;
            this.mcampos.csaldo = reg.registro.pk;
        }
    }

    seleccionaRegistroCobExt(evento: any) {
        const registro = evento.data;
        this.mcampos.nsaldo = registro.nombre;
        this.mcampos.csaldo = registro.pk;
        // para oculatar el dialogo.
        this.displayCobExtra = false;
        if (this.tran === 141) {
            this.calculaComision();
        }
    }

    mostrarLovCuenta(): void {
        this.lovCta.mfiltros.movimiento = true;
        this.lovCta.consultar();
        this.lovCta.showDialog();
    }

    fijarLovCuenta(reg: any): void {
        this.mcampos.codigocontable = reg.registro.pk.ccuenta;
        this.mcampos.ncuentacontable = reg.registro.nombre;
    }

    /**calcula monto de cobranza extrajudicial */
    public calculaComision() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CALCULARTARIFACOBEXTRAJUDI';
        rqConsulta.cmoneda = this.mcampos.cmoneda;
        rqConsulta.cservicio = this.mcampos.csaldo;
        rqConsulta.coperacion = this.mcampos.coperacion;
        rqConsulta.grabarlog = '0';
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.tarifa = resp.tarifa
                    this.mcampos.numcuotas = 1;
                    this.mcampos.ingresado = resp.ingresado;
                    this.mcampos.monto = resp.tarifa - this.mcampos.ingresado;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    /**calcula monto de cobranza extrajudicial */
    public consultarValorCuotaDiasVencido() {
        if (this.tran !== 141) {
            return;
        }
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CALCULARVALORCUOTAYDIASVENCIDO';
        rqConsulta.coperacion = this.mcampos.coperacion;
        rqConsulta.grabarlog = '0';
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.diasvencido = resp.diasvencido;
                    this.valorcuota = resp.valorcuota;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }


    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consDefCxc = super.crearConsulta('TcarCuentaPorCobrar', 'Y', 't.pk', {}, {});
        consDefCxc.cantidad = 100;
        this.addConsultaCatalogos('DEFCXC', consDefCxc, this.ldefinicioncxc, this.llenarDefCxc, null, this.componentehijo);

        const consCobExt = super.crearConsulta('TcarCobranzaExtrajudicial', 'Y', 't.tarifa', {}, {});
        consCobExt.cantidad = 200;
        this.addConsultaCatalogos('COBEXTJUD', consCobExt, this.lcobextrajudicialtotal, this.llenarCobExtraJud, null, this.componentehijo);

        let mfiltrosCons: any = { pk_ccatalogo: 49, activo: true, clegal: 'JUD' };
        let mfiltrosEsp: any = {};
        if (this.tran === 142) {
            mfiltrosCons = { pk_ccatalogo: 49, activo: true };
            mfiltrosEsp = { clegal: 'not in (\'JUD\')' };
        }
        const conCons = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, mfiltrosEsp, mfiltrosCons);
        conCons.cantidad = 200;
        this.addConsultaCatalogos('CONSCXC', conCons, this.lconceptocxc, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    public llenarDefCxc(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.ldefinicioncxc = pListaResp;
    }

    public llenarCobExtraJud(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lcobextrajudicialtotal = pListaResp;
    }

}
