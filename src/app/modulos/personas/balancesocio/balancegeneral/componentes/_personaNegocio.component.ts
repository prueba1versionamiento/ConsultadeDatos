import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { PersonaComercializacionComponent } from './_personaComercializacion.component';
import { PersonaServiciosComponent } from './_personaServicios.component';
import { PersonaProduccionComponent } from './_personaProduccion.component';
import { PersonasGastosComponent } from './_personaGastos.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-persona-negocio',
    templateUrl: '_personaNegocio.html',
    styles: [],
    imports: [SharedModule, PersonasGastosComponent, PersonaComercializacionComponent, PersonaServiciosComponent, PersonaProduccionComponent],

})
export class PersonaNegocioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(PersonasGastosComponent, { static: false })
    personaGastosComponent?: PersonasGastosComponent;

    @ViewChild(PersonaComercializacionComponent, { static: false })
    personaComercializacionComponent?: PersonaComercializacionComponent;

    @ViewChild(PersonaServiciosComponent, { static: false })
    personaServiciosComponent?: PersonaServiciosComponent;

    @ViewChild(PersonaProduccionComponent, { static: false })
    personaProduccionComponent?: PersonaProduccionComponent;

    lnegociosgastos: any[] = [];
    lnegociosservicios: any[] = [];
    lnegocioscomercios: any[] = [];
    lnegociosproduccion: any[] = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperNegocio', 'TPERNEGOCIO', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
        // No existe para el padre
        super.actualizar();
    }

    eliminar() {
        // No existe para el padre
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
        // No existe para el padre
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cnegocio', this.mfiltros, this.mfiltrosesp);
        consulta.cantidad = 10;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {

        if (!this.estaVacio(resp.TPERNEGOCIO)) {
            super.postQueryEntityBean(resp);
            this.lnegociosgastos = this.lregistros;
            this.lnegociosservicios = this.lregistros.filter((negocio: any) => negocio.tiponegociocdetalle === 'SER');
            this.lnegocioscomercios = this.lregistros.filter((negocio: any) => negocio.tiponegociocdetalle === 'COM');
            this.lnegociosproduccion = this.lregistros.filter((negocio: any) => negocio.tiponegociocdetalle === 'PRO');
        }

        if (resp.cod !== 'OK') {
            return;
        }
        setTimeout(() => {
            if (this.estaVacio(resp.BALANCE)) {
                this.personaGastosComponent.postQuery(resp);
                this.personaProduccionComponent.personaItemsProduccionComponent.postQuery(resp);
                this.personaComercializacionComponent.postQuery(resp);
                this.personaServiciosComponent.postQuery(resp);
                this.personaProduccionComponent.postQuery(resp);
            } else {
                this.consultaDto();
            }
        }, 1);

    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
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

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }
    // Fin MANTENIMIENTO *********************

    consultaDto() {
        this.lconsulta = [];
        this.fijarFiltrosConsDto();

        const conGastos = this.personaGastosComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaGastosComponent.alias, conGastos);

        const conComercializacion = this.personaComercializacionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaComercializacionComponent.alias, conComercializacion);

        const conServicios = this.personaServiciosComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaServiciosComponent.alias, conServicios);

        const conProduccion = this.personaProduccionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaProduccionComponent.alias, conProduccion);

        const conItemsProduccion = this.personaProduccionComponent.personaItemsProduccionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaProduccionComponent.personaItemsProduccionComponent.alias, conItemsProduccion);

        super.consultar();
    }

    public fijarFiltrosConsDto() {
        this.personaGastosComponent.mfiltros.pk_cpersona = this.mfiltros.pk_cpersona;
        this.personaComercializacionComponent.mfiltros.pk_cpersona = this.mfiltros.pk_cpersona;
        this.personaServiciosComponent.mfiltros.pk_cpersona = this.mfiltros.pk_cpersona;
        this.personaProduccionComponent.mfiltros.pk_cpersona = this.mfiltros.pk_cpersona;
        this.personaProduccionComponent.personaItemsProduccionComponent.mfiltros.pk_cpersona = this.mfiltros.pk_cpersona;

        this.personaGastosComponent.fijarFiltrosConsulta();
        this.personaComercializacionComponent.fijarFiltrosConsulta();
        this.personaServiciosComponent.fijarFiltrosConsulta();
        this.personaProduccionComponent.fijarFiltrosConsulta();
        this.personaProduccionComponent.personaItemsProduccionComponent.fijarFiltrosConsulta();
    }

}
