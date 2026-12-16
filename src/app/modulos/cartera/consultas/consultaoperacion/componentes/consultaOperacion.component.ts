import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { DatosGeneralesComponent } from '../submodulos/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../submodulos/datosgenerales/componentes/_solicitud.component';

import { TablaAmortizacionComponent } from '../submodulos/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { SegurosComponent } from '../submodulos/seguros/componentes/_seguros.component';
import { GastosLiquidacionComponent } from '../submodulos/gastosliquidacion/componentes/_gastosLiquidacion.component';
import { ValVencidosComponent } from '../submodulos/valvencidos/componentes/_valVencidos.component';
import { CuentasDebitoComponent } from '../submodulos/cuentasdebito/componentes/_cuentasdebito.component';
import { PersonasRelacionadasComponent } from '../submodulos/personasrelacionadas/componentes/_personasRelacionadas.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { PagosComponent } from '../submodulos/pagos/componentes/_pagos.component';
import { CxcComponent } from '../submodulos/cxc/componentes/_cxc.component';
import { GarantiasOperacionComponent } from '../submodulos/garantiasoperacion/componentes/_garantiasOperacion.component';
import { GestionCobranzaComponent } from '../submodulos/gestioncobranza/componentes/_gestioncobranza.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-consulta-operacion',
    templateUrl: 'consultaOperacion.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent, DatosGeneralesComponent, SegurosComponent, GastosLiquidacionComponent, ValVencidosComponent, SolicitudComponent,
        CuentasDebitoComponent, PersonasRelacionadasComponent, PagosComponent, CxcComponent, GarantiasOperacionComponent, GestionCobranzaComponent, TablaAmortizacionComponent],
})
export class ConsultaOperacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false })
    private lovOperacion: LovOperCarteraComponent;

    @ViewChild(DatosGeneralesComponent, { static: true })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponent: SolicitudComponent;

    @ViewChild(ValVencidosComponent, { static: false })
    valVencidosComponent: ValVencidosComponent;

    @ViewChild(GastosLiquidacionComponent, { static: false })
    gastosLiquidacionComponent: GastosLiquidacionComponent;

    @ViewChild(SegurosComponent, { static: false })
    segurosComponent: SegurosComponent;

    @ViewChild(CuentasDebitoComponent, { static: false })
    cuentasDebitoComponent: CuentasDebitoComponent;

    @ViewChild(PersonasRelacionadasComponent, { static: true })
    personasRelComponent: PersonasRelacionadasComponent;

    @ViewChild(GarantiasOperacionComponent, { static: true })
    garantias: GarantiasOperacionComponent;

    @ViewChild(TablaAmortizacionComponent, { static: false })
    tablaAmortizacionComponent: TablaAmortizacionComponent;

    @ViewChild(PagosComponent, { static: false })
    pagos: PagosComponent;

    @ViewChild(CxcComponent, { static: false })
    cxc: CxcComponent;

    @ViewChild(GestionCobranzaComponent, { static: false })
    gestioncobranza: GestionCobranzaComponent;

    esPosicionConsolidada: boolean = false;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'CONSULTAOPERACION', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);

        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.route['queryParams'].subscribe((p: any) => {
            if (!this.esTabActual()) {
                return;
            }
            if (!this.estaVacio(p.coperacion)) {
                this.lovOperacion.mcampos.coperacioncartera = p.coperacion;
                this.lovOperacion.consultarDatosOperacionCartera();
            }
        });
    }

    selectRegistro(registro: any) {
        // No existe para el padre
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        // No existe para el padre
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.
        this.segurosComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        const conSeguro = this.segurosComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.segurosComponent.alias, conSeguro);

        this.cuentasDebitoComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        const conCuentasDebtio = this.cuentasDebitoComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.cuentasDebitoComponent.alias, conCuentasDebtio);

        this.personasRelComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        const conPerRel = this.personasRelComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personasRelComponent.alias, conPerRel);

        this.garantias.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        const conGar = this.garantias.crearDtoConsulta();
        this.addConsultaPorAlias(this.garantias.alias, conGar);

        this.gastosLiquidacionComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        const conGastos = this.gastosLiquidacionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.gastosLiquidacionComponent.alias, conGastos);

        const conGestorCobranza = this.gestioncobranza.crearDtoConsulta();
        this.addConsultaPorAlias(this.gestioncobranza.alias, conGestorCobranza);
    }

    private fijarFiltrosConsulta() {
        this.solicitudComponent.mfiltrosigual.coperacion = this.mcampos.coperacion;
        this.solicitudComponent.fijarFiltrosConsulta();

        this.valVencidosComponent.mfiltrosigual.coperacion = this.mcampos.coperacion;
        this.valVencidosComponent.fijarFiltrosConsulta();

        this.segurosComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        this.segurosComponent.fijarFiltrosConsulta();

        this.cuentasDebitoComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        this.cuentasDebitoComponent.fijarFiltrosConsulta();

        this.personasRelComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        this.personasRelComponent.fijarFiltrosConsulta();

        this.garantias.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        this.garantias.fijarFiltrosConsulta();

        this.gastosLiquidacionComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        this.gastosLiquidacionComponent.fijarFiltrosConsulta();

        this.tablaAmortizacionComponent.mfiltrosigual.coperacion = this.mcampos.coperacion;
        this.tablaAmortizacionComponent.fijarFiltrosConsulta();

        this.pagos.mfiltrosigual.coperacion = this.mcampos.coperacion;
        this.pagos.fijarFiltrosConsulta();

        this.cxc.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        this.cxc.fijarFiltrosConsulta();

        this.gestioncobranza.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        this.gestioncobranza.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.solicitudComponent.validaFiltrosRequeridos() && this.segurosComponent.validaFiltrosRequeridos() &&
            this.gastosLiquidacionComponent.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.solicitudComponent.rqConsulta.grabarlog = '0';
        this.solicitudComponent.consultar();
        this.valVencidosComponent.rqConsulta.grabarlog = '0';
        this.valVencidosComponent.consultar();
        this.segurosComponent.postQuery(resp);
        this.personasRelComponent.postQuery(resp);
        this.garantias.postQuery(resp);
        this.cuentasDebitoComponent.postQuery(resp);
        this.gastosLiquidacionComponent.postQuery(resp);
        this.tablaAmortizacionComponent.rqConsulta.grabarlog = '0';
        this.tablaAmortizacionComponent.consultar();
        this.gestioncobranza.postQuery(resp);

        this.pagos.lconsolidado = [];
        this.cxc.lregistros = [];
        this.cxc.mcampos.csaldo = null;

        this.solicitudComponent.mfiltrosigual.cpersona = this.lovOperacion.mcampos.cpersona;
        this.segurosComponent.mcampos.cpersona = this.lovOperacion.mcampos.cpersona;
        this.gastosLiquidacionComponent.mcampos.cpersona = this.lovOperacion.mcampos.cpersona;

        this.garantias.mcampos.cpersona = this.lovOperacion.mcampos.cpersona;
        this.garantias.mcampos.npersona = this.lovOperacion.mcampos.npersona;
    }

    grabar(): void {

    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.solicitudComponent.validaGrabar() && this.segurosComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        this.mcampos.csolicitud = resp.csolicitud;

        this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
        this.segurosComponent.postCommit(resp, this.getDtoMantenimiento(this.segurosComponent.alias));
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.consultar();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltrosesp.cestatus = 'not in (\'NEG\')';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosEstReg: any = { 'pk_ccatalogo': 9385 };
        const consultaEstReg = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosEstReg, {});
        consultaEstReg.cantidad = 50;
        this.addConsultaCatalogos('ESTADOREGISTRO', consultaEstReg, this.garantias.lestadoregistro, this.llenaListaEstadoRegistro, 'pk.cdetalle', this.componentehijo);


        const mfiltrosCausa: any = { 'pk_ccatalogo': 9386 };
        const consultaCausa = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosCausa, {});
        consultaCausa.cantidad = 50;
        this.addConsultaCatalogos('CAUSAELIMINACION', consultaCausa, this.personasRelComponent.lcausaeliminacion, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    public llenaListaEstadoRegistro(pLista: any, pListaResp, campopk = 'pk', agregaRegistroVacio = true, componentehijo = null): any {
        super.llenaListaCatalogo(componentehijo.garantias.lestadoregistro, pListaResp, campopk, agregaRegistroVacio, componentehijo);
        super.llenaListaCatalogo(componentehijo.personasRelComponent.lestadoregistro, pListaResp, campopk, agregaRegistroVacio, componentehijo);
    }
}
