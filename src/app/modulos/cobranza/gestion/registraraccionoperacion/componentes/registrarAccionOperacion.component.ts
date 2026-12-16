import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DatosGeneralesComponent } from '../submodulos/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../submodulos/datosgenerales/componentes/_solicitud.component';
import { TablaAmortizacionComponent } from '../submodulos/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { ValVencidosComponent } from '../submodulos/valvencidos/componentes/_valVencidos.component';
import { CuentasDebitoComponent } from '../submodulos/cuentasdebito/componentes/_cuentasdebito.component';
import { PersonasRelacionadasComponent } from '../submodulos/personasrelacionadas/componentes/_personasRelacionadas.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { PagosComponent } from '../submodulos/pagos/componentes/_pagos.component';
import { AccionesOperacionComponent } from '../submodulos/accionesoperacion/componentes/_accionesOperacion.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-registra-accion-ope',
    templateUrl: 'registrarAccionOperacion.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent, DatosGeneralesComponent, TablaAmortizacionComponent, ValVencidosComponent, CuentasDebitoComponent, PersonasRelacionadasComponent, PagosComponent, AccionesOperacionComponent, SolicitudComponent],
})
export class RegistrarAccionOperacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: true })
    private lovOperacion: LovOperCarteraComponent;

    @ViewChild(DatosGeneralesComponent, { static: true })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponent: SolicitudComponent;

    @ViewChild(ValVencidosComponent, { static: true })
    valVencidosComponent: ValVencidosComponent;

    @ViewChild(CuentasDebitoComponent, { static: true })
    cuentasDebitoComponent: CuentasDebitoComponent;

    @ViewChild(PersonasRelacionadasComponent, { static: true })
    personasRelComponent: PersonasRelacionadasComponent;

    @ViewChild(TablaAmortizacionComponent, { static: true })
    tablaAmortizacionComponent: TablaAmortizacionComponent;

    @ViewChild(PagosComponent, { static: true })
    pagos: PagosComponent;

    @ViewChild(AccionesOperacionComponent, { static: true })
    accionesOpe: AccionesOperacionComponent;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'RegistrarAccionOperacion', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.lovOperacion.isDisableCoperacion = true;
        this.route['queryParams'].subscribe((p: any) => {
            if (!this.esTabActual()) {
                return;
            }
            if (p.coperacion) {
                this.accionesOpe.mcampos.cgestion = p.cgestion;
                this.accionesOpe.mcampos.coperacion = p.coperacion;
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

        this.cuentasDebitoComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        const conCuentasDebtio = this.cuentasDebitoComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.cuentasDebitoComponent.alias, conCuentasDebtio);

        this.personasRelComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        const conPerRel = this.personasRelComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personasRelComponent.alias, conPerRel);

        this.accionesOpe.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        const conAccionesOpe = this.accionesOpe.crearDtoConsulta();
        this.addConsultaPorAlias(this.accionesOpe.alias, conAccionesOpe);
    }

    private fijarFiltrosConsulta() {
        this.solicitudComponent.mfiltrosigual.coperacion = this.mcampos.coperacion;
        this.solicitudComponent.fijarFiltrosConsulta();

        this.valVencidosComponent.mfiltrosigual.coperacion = this.mcampos.coperacion;
        this.valVencidosComponent.fijarFiltrosConsulta();

        this.cuentasDebitoComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        this.cuentasDebitoComponent.fijarFiltrosConsulta();

        this.personasRelComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        this.personasRelComponent.fijarFiltrosConsulta();

        this.accionesOpe.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        this.accionesOpe.fijarFiltrosConsulta();

        this.tablaAmortizacionComponent.mfiltrosigual.coperacion = this.mcampos.coperacion;
        this.tablaAmortizacionComponent.fijarFiltrosConsulta();

        this.pagos.mfiltrosigual.coperacion = this.mcampos.coperacion;
        this.pagos.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.solicitudComponent.validaFiltrosRequeridos() && this.accionesOpe.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.solicitudComponent.consultar();
        this.valVencidosComponent.consultar();
        this.personasRelComponent.postQuery(resp);
        this.accionesOpe.postQuery(resp);
        this.cuentasDebitoComponent.postQuery(resp);

        this.tablaAmortizacionComponent.consultar();
        if (this.permisos.pagos) {
            this.pagos.consultar();
        }

        this.solicitudComponent.mfiltrosigual.cpersona = this.solicitudComponent.registro.cpersona;
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = [];
        super.addMantenimientoPorAlias(this.accionesOpe.alias, this.accionesOpe.getMantenimiento(1));
        super.grabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.accionesOpe.validaGrabar();
    }

    public postCommit(resp: any) {
        this.mcampos.csolicitud = resp.csolicitud;

        this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
        this.accionesOpe.postCommit(resp, this.getDtoMantenimiento(this.accionesOpe.alias));
    }

    /**
     * La consulta se ejecuta en lov de operaciones, usado por el lov operacion cartera.
     */
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosTipGest: any = { 'pk_ccatalogo': 230 };
        const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosTipGest);
        consultaProf.cantidad = 50;
        this.addConsultaCatalogos('TIPOGESTION', consultaProf, this.accionesOpe.ltipogestion, super.llenaListaCatalogo, 'pk.cdetalle');


        const mfiltrosTipContact: any = { 'pk_ccatalogo': 231 };
        const consultaEtnia = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosTipContact);
        consultaEtnia.cantidad = 50;
        this.addConsultaCatalogos('TIPOCONTACTO', consultaEtnia, this.accionesOpe.ltipocontacto, super.llenaListaCatalogo, 'pk.cdetalle');


        const mfiltrosResContact: any = { 'pk_ccatalogo': 232 };
        const consultaOrgIng = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosResContact);
        consultaOrgIng.cantidad = 100;
        this.addConsultaCatalogos('RESULTADO', consultaOrgIng, this.accionesOpe.lresultadocontacto, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }
}
