import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovPromotorComponent } from '../../../lov/promotor/componentes/lov.promotor.component';
import { InformacionGeneralPromotorComponent } from '../submodulos/promotor/componentes/_informacionGeneralPromotor.component';
import { PromotorComponent } from '../submodulos/promotor/componentes/_promotor.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { ConfirmationService } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';


@Component({
    selector: 'app-creacion-promotores',
    templateUrl: 'creacionPromotores.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, DocsTransaccionModule, InformacionGeneralPromotorComponent, PromotorComponent, LovPromotorComponent]
})
export class CreacionPromotoresComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PromotorComponent, { static: true })
    promotorComponent: PromotorComponent;

    @ViewChild(InformacionGeneralPromotorComponent, { static: false })
    informacionGeneralPromotorComponent: InformacionGeneralPromotorComponent;

    @ViewChild(DocsTransaccionComponent, { static: false })
    docsportransaccion: DocsTransaccionComponent;

    @ViewChild(LovPromotorComponent, { static: true })
    private lovPromotor: LovPromotorComponent;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    public listasnegras: any = [];

    public totalActualiza: any;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'CREAPROMOTORES', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
    }

    ngAfterViewInit() {
        this.route['queryParams'].subscribe((p: any) => {
            if (!this.esTabActual()) {
                return;
            }
            if (!this.estaVacio(p.cpersona)) {
                this.mcampos.cpersona = p.cpersona;
                this.mcampos.npersona = p.npersona;
                this.consultar();
            }
        });
        //this.consultarCatalogos();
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

    consultarAnterior() {
    }

    consultarSiguiente() {
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.
        if (this.tran === 1051) {
            const conPromotor = this.promotorComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.promotorComponent.alias, conPromotor);
        }
        if (this.tran === 1050) {
            const conPersona = this.promotorComponent.crearDtoConsultaPersona();
            this.addConsultaPorAlias("PERSONADETALLE", conPersona);
        }
    }

    private fijarFiltrosConsulta() {
        this.promotorComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.promotorComponent.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.promotorComponent.postQuery(resp);
        if (resp.cod === 'OK' && !this.estaVacio(resp.PROMOTOR) && this.tran === 1051) {
            this.informacionGeneralPromotorComponent.mostrareditar = true;
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.limpiarMensajes();
        if (!this.grabo) {
            if (!this.validarEmail(this.promotorComponent.registro.email)) {
                return;
            }
            this.lmantenimiento = []; // Encerar Mantenimiento
            super.addMantenimientoPorAlias(this.promotorComponent.alias, this.promotorComponent.getMantenimiento(1));
            super.grabar();
        } else {
            this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
        }

    }

    validarEmail(email) {
        if (email != null) {
            if (email !== "") {
                const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
                if (!re.test(String(email).toLowerCase())) {
                    this.mostrarMensajeError("EL EMAIL NO TIENE FORMATO CORRECTO");
                    return false;
                };
            }
        }
        return (true);
    };

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.promotorComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        this.promotorComponent.postCommit(resp, this.getDtoMantenimiento(this.promotorComponent.alias));
        this.rqMantenimiento.cmodulo = this.mod;
        this.rqMantenimiento.ctransaccion = this.tran;
    }

    /**Muestra lov de promotor */
    mostrarLovPromotor(): void {
        //this.lovPromotor.mfiltros.tipodepersona = 'N';
        this.lovPromotor.showDialog();
    }

    /**Retorno de lov de promotor*/
    fijarLovPromotorSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpromotor = reg.registro.cpromotor;
            this.mcampos.npersona = reg.registro.nombre;
            this.promotorComponent.registro.identificacion = reg.registro.identificacion;
            this.promotorComponent.registro.nombre = reg.registro.nombre;
            this.consultar();
        }
    }
    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.promotorComponent.registro.identificacion = reg.registro.identificacion;
            this.promotorComponent.registro.nombre = reg.registro.nombre;
            this.consultar();
        }
    }

    /**Buscar promotor */
    buscarPromotor(): void {
        if (!this.estaVacio(this.mcampos.identificacion)) {
            this.promotorComponent.registro.identificacion = this.mcampos.identificacion;
            this.consultar();
        } else {
            this.mostrarMensajeError("Identificación necesaria, para realizar la busqueda.");
            return;
        }
    }

    actualizarPatrimonio(event: any) {
        this.totalActualiza = event;
    }
    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {

    }
}
