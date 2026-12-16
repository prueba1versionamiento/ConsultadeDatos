import { Component, OnInit, AfterViewInit, Input, ViewChild, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { PersonaBalanceComponent } from '@cima/modulos/personas/creacionnaturales/submodulos/balance/componentes/_personaBalance.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { NgForm } from '@angular/forms';
import { ResumenBalanceComponent } from './_resumenBalance.component';
import { PersonaNegocioComponent } from './_personaNegocio.component';
import { PersonaInventarioComponent } from '@cima/modulos/personas/inventarios/componentes/personaInventario.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AccordionModule } from 'primeng/accordion';
import { ChipModule } from 'primeng/chip';

@Component({
    selector: 'app-balance-general',
    templateUrl: '_balanceGeneral.html',
    imports: [SharedModule, LovPersonasComponent, AccordionModule, PersonaBalanceComponent, ResumenBalanceComponent, PersonaNegocioComponent, PersonaInventarioComponent, ChipModule],

})
export class BalanceGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaNegocioComponent, { static: true })
    personaNegocioComponent: PersonaNegocioComponent;

    @ViewChild(PersonaBalanceComponent, { static: true })
    personaBalanceComponent: PersonaBalanceComponent;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(PersonaInventarioComponent, { static: true })
    private personaInventarioComponent: PersonaInventarioComponent;

    //Componente para el resumen del balance
    @ViewChild(ResumenBalanceComponent, { static: true })
    resumenBalanceComponent: ResumenBalanceComponent;

    @Output() evento: EventEmitter<any> = new EventEmitter();

    infoValidada: boolean = false;

    activeIndex = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'BALANCEGENERAL', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.personaInventarioComponent.permiteBusquedaPorPersona = false;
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

    public selectRegistro(registro: any) {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }

        this.crearDtoConsulta();
        super.consultar();


    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.

        const conNegocio = this.personaNegocioComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaNegocioComponent.alias, conNegocio);

        const conBalance = this.personaBalanceComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaBalanceComponent.alias, conBalance);

        const conInventario = this.personaInventarioComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaInventarioComponent.alias, conInventario);

        /*const conResumenBalance = this.resumenBalanceComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.resumenBalanceComponent.alias, conResumenBalance);*/

    }

    private fijarFiltrosConsulta() {
        this.personaNegocioComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaBalanceComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.resumenBalanceComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaInventarioComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;

        this.personaNegocioComponent.fijarFiltrosConsulta();
        this.personaBalanceComponent.fijarFiltrosConsulta();
        this.personaInventarioComponent.fijarFiltrosConsulta();

        //this.resumenBalanceComponent.fijarFiltrosConsulta();

    }

    validaFiltrosConsulta(): boolean {
        return this.personaNegocioComponent.validaFiltrosRequeridos() && this.personaBalanceComponent.validaFiltrosRequeridos() && this.personaInventarioComponent.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {

        if (this.estaVacio(resp.BALANCE)) {
            this.mostrarMensajeError("PERSONA NO TIENE BALANCE REGISTRADO");
            return;
        }

        this.personaNegocioComponent.postQuery(resp);
        this.personaBalanceComponent.postQuery(resp);
        this.personaInventarioComponent.postQuery(resp);

        if (resp.cod === 'OK') {
            this.infoValidada = true;
            this.resumenBalanceComponent.consultar();
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        super.addMantenimientoPorAlias(this.personaBalanceComponent.alias, this.personaBalanceComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.personaNegocioComponent.personaGastosComponent.alias, this.personaNegocioComponent.personaGastosComponent.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.personaNegocioComponent.personaComercializacionComponent.alias, this.personaNegocioComponent.personaComercializacionComponent.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.personaNegocioComponent.personaServiciosComponent.alias, this.personaNegocioComponent.personaServiciosComponent.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.personaNegocioComponent.personaProduccionComponent.alias, this.personaNegocioComponent.personaProduccionComponent.getMantenimiento(4));
        super.addMantenimientoPorAlias(this.personaNegocioComponent.personaProduccionComponent.personaItemsProduccionComponent.alias, this.personaNegocioComponent.personaProduccionComponent.personaItemsProduccionComponent.getMantenimiento(5));
        super.addMantenimientoPorAlias(this.personaInventarioComponent.alias, this.personaInventarioComponent.getMantenimiento(6));

        this.rqMantenimiento.cpersona = this.mcampos.cpersona;
        this.rqMantenimiento.c_pk_cpersona = this.mcampos.cpersona;
        this.rqMantenimiento.guardarBalance = false;
        // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
        super.grabar({ multiplecommit: false });
    }

    public postCommit(resp: any) {
        this.personaBalanceComponent.postCommit(resp, this.getDtoMantenimiento(this.personaBalanceComponent.alias));
        this.personaNegocioComponent.personaGastosComponent.postCommit(resp, this.getDtoMantenimiento(this.personaNegocioComponent.personaGastosComponent.alias));
        this.personaNegocioComponent.personaComercializacionComponent.postCommit(resp, this.getDtoMantenimiento(this.personaNegocioComponent.personaComercializacionComponent.alias));
        this.personaNegocioComponent.personaServiciosComponent.postCommit(resp, this.getDtoMantenimiento(this.personaNegocioComponent.personaServiciosComponent.alias));
        this.personaNegocioComponent.personaProduccionComponent.postCommit(resp, this.getDtoMantenimiento(this.personaNegocioComponent.personaProduccionComponent.alias));
        this.personaNegocioComponent.personaProduccionComponent.personaItemsProduccionComponent.postCommit(resp, this.getDtoMantenimiento(this.personaNegocioComponent.personaProduccionComponent.personaItemsProduccionComponent.alias));
        this.personaInventarioComponent.postCommit(resp, this.getDtoMantenimiento(this.personaInventarioComponent.alias));

        if (resp.cod == 'OK') {
            this.resumenBalanceComponent.consultar();
        }
    }

    actualizarPatrimonio(event: any) {
        this.evento.emit(event);
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        if (this.tran === 6) {
            this.lovPersonas.mfiltrosesp.csocio = 'is not null';
        }
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.fnacimiento = reg.registro.fnacimiento;

            this.personaInventarioComponent.mcampos.cpersona = reg.registro.cpersona;
            // Consulta los negocios de la persona.
            this.personaBalanceComponent.mcampos.cpersona = this.mcampos.cpersona;
            this.personaBalanceComponent.consultarCatalogos();

            this.consultar();
        }
    }

    onActiveIndexChange(event: any) {
        this.activeIndex = event;
    }
}
