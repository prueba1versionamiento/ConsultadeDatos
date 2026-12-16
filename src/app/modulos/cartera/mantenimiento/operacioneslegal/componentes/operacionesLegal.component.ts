import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-ope-legal',
    templateUrl: 'operacionesLegal.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent, LovPersonasComponent],
})
export class OperacionesLegalComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: true })
    private lovOperacion: LovOperCarteraComponent;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    public lestadosdemanda: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarOperacionLegal', 'TCAROPERACIONLEGAL', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        // solo los que estan en legal
        this.lovOperacion.buscarporcuenta = false;

        this.consultarCatalogos();
    }

    crearNuevo() {
        //
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nabogado', 'i.pk.ccompania=t.ccompania and i.pk.cpersona=t.cpersonaabogado');
        consulta.cantidad = 20;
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

    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mfiltros.pk = this.mcampos.coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.consultar();
    }

    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltrosesp.cestatus = 'in (\'VIG\',\'VEN\')';
        this.lovOperacion.mfiltrosesp.ccondicionoperativa = 'in (\'LEG\')';
        this.lovOperacion.showDialogPersona();
    }

    fijarLovOperacionCarteraSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mfiltros.pk = this.mcampos.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.consultar();
    }

    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        this.lovPersonas.showDialog();
    }

    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpersonaabogado = reg.registro.cpersona;
            this.registro.mdatos.nabogado = reg.registro.nombre;
        }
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
