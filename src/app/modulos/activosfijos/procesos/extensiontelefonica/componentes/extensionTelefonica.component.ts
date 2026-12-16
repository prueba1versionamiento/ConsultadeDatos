import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { InformacionGeneralPromotorComponent } from '../submodulos/promotor/componentes/_informacionGeneralPromotor.component';
import { PromotorComponent } from '../submodulos/promotor/componentes/_promotor.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { ConfirmationService } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';


@Component({
    selector: 'app-mantenimiento-extension',
    templateUrl: 'extensionTelefonica.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, DocsTransaccionModule, InformacionGeneralPromotorComponent, PromotorComponent],
})
export class ExtensionTelefonicaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PromotorComponent, { static: true })
    promotorComponent: PromotorComponent;

    @ViewChild(InformacionGeneralPromotorComponent, { static: false })
    informacionGeneralPromotorComponent: InformacionGeneralPromotorComponent;

    @ViewChild(DocsTransaccionComponent, { static: false })
    docsportransaccion: DocsTransaccionComponent;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    public listasnegras: any = [];

    public totalActualiza: any;

    datosjson: any = {};


    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'TthuEmpleado', 'DATOSFUNCIONARIO', false);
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

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONSULTADATOSFUNCIONARIO';
        rqConsulta.cpersona = this.mcampos.cpersona;        //this.rqMantenimiento.cpersona;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        this.informacionGeneralPromotorComponent.mostrardatos = false;
                        return;
                    } else {
                        this.informacionGeneralPromotorComponent.mostrardatos = true;
                    }
                    this.datosjson = resp.DATOSFUNCIONARIO;
                    this.asignarDatosFuncionario();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    /**
     * asignarDatosFuncionario
     */
    public asignarDatosFuncionario() {

        this.promotorComponent.registro.pk = this.mcampos.cpersona;
        this.promotorComponent.registro.mdatos.ncargo = this.datosjson.ncargo;
        this.promotorComponent.registro.mdatos.nsucursal = this.datosjson.nsucursal;
        this.promotorComponent.registro.nextension = this.datosjson.nextension;
    }

    private fijarFiltrosConsulta() {
        this.promotorComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.promotorComponent.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        //this.promotorComponent.postQuery(resp);
        if (resp.cod === 'OK') {

        } else {
            this.mostrarMensajeError('Errrorr...')
        }

    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.limpiarMensajes();
        if (!this.grabo) {
            this.actualizar();
            this.rqMantenimiento.numpersona = this.mcampos.cpersona;
            this.rqMantenimiento.nextension = this.promotorComponent.registro.nextension;
            this.lmantenimiento = []; // Encerar Mantenimiento
            /* super.addMantenimientoPorAlias(this.promotorComponent.alias, this.promotorComponent.getMantenimiento(1)); */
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

        //console.log(resp);

    }

    /**Muestra lov de promotor */
    /* mostrarLovPromotor(): void {
        //this.lovPromotor.mfiltros.tipodepersona = 'N';
        this.lovPromotor.showDialog();
    } */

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
            this.promotorComponent.registro.mdatos.identificacion = reg.registro.identificacion;
            this.promotorComponent.registro.mdatos.nombre = reg.registro.nombre;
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
