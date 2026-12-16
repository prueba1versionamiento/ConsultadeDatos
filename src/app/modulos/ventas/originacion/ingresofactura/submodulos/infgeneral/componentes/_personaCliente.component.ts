import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

@Component({
    selector: 'app-persona-cliente',
    template: ``,
    standalone: true
})
export class PersonaClienteComponent extends BaseComponent implements OnInit, AfterViewInit {

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbContribuyente', 'CLIENTE', true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        super.crearNuevo();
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

    consultar() {
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TtrbTipoContribuyente', 'nombre', 'ncontribuyente', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TtrbTipoRegimen', 'nombre', 'ntiporegimen', 'i.pk = (select ctiporegimen from TtrbTipoContribuyente tc where tc.pk = t.ctipocontribuyente) ');
        consulta.addSubquery('TtrbTipoContribuyente', 'esobligadocontab', 'obligadollevarcontab', 'i.pk = t.ctipocontribuyente');
        consulta.addSubquery('TperPersonaDireccion', 'tipoidentificatributariacdet', 'tipoidentificatributariacdet', 'i.pk.ccompania = t.pk.ccompania and i.pk.cpersona = t.pk.cpersona and i.esdirecciontributaria=true');
        consulta.addSubquery('TperPersonaDireccion', 'identificaciontributaria', 'identificaciontributaria', 'i.pk.ccompania = t.pk.ccompania and i.pk.cpersona = t.pk.cpersona and i.esdirecciontributaria=true');
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.actualizar();
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        return super.validaGrabar('NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO[INFORMACION GENERAL]');
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }
}