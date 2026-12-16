import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-legal',
    templateUrl: 'legal.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent],
})
export class LegalComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: true })
    private lovOperacion: LovOperCarteraComponent;

    public lestadosdemanda: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarOperacionLegalEtapa', 'TCAROPERACIONLEGALETAPA', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        // solo los que estan en legal
        this.lovOperacion.buscarporcuenta = false;

        this.consultarCatalogos();
    }

    crearNuevo() {
        if (this.estaVacio(this.mfiltros.pk_coperacion)) {
            this.mostrarMensajeError('OPERACIÓN DE CARTERA REQUERIDA');
        }
        super.crearNuevo();
        this.registro.pk.coperacion = this.mfiltros.pk_coperacion;
        this.registro.pk.cetapaccatalogo = 9384;
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso', this.mfiltros, this.mfiltrosesp);
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

        if (resp.cod == 'OK') {
            this.enproceso = false;
            this.consultar();
        }
    }


    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mfiltros.pk_coperacion = this.mcampos.coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.consultar();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltrosesp.cestatus = 'in (\'VIG\',\'VEN\')';
        this.lovOperacion.mfiltrosesp.ccondicionoperativa = 'in (\'LEG\')';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mfiltros.pk_coperacion = this.mcampos.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltroOrIng: any = { 'pk_ccatalogo': 9384 };
        const consultaOrgIng = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltroOrIng, {});
        consultaOrgIng.cantidad = 100;
        this.addConsultaCatalogos('ESTADOSDEMANDA', consultaOrgIng, this.lestadosdemanda, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }
}
