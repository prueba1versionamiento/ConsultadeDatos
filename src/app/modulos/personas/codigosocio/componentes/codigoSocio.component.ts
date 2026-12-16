import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { InformacionGeneralSocioComponent } from '../submodulos/socio/componentes/_informacionGeneralSocio.component';
import { SocioComponent } from '../submodulos/socio/componentes/_socio.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { ConfirmationService } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';


@Component({
    selector: 'app-mantenimiento-socio',
    templateUrl: 'codigoSocio.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, DocsTransaccionModule, InformacionGeneralSocioComponent, SocioComponent],
})
export class CodigoSocioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(SocioComponent, { static: true })
    socioComponent: SocioComponent;

    @ViewChild(InformacionGeneralSocioComponent, { static: false })
    informacionGeneralSocioComponent: InformacionGeneralSocioComponent;

    @ViewChild(DocsTransaccionComponent, { static: false })
    docsportransaccion: DocsTransaccionComponent;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    public listasnegras: any = [];

    public totalActualiza: any;

    datosjson: any = {};


    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'TperPersonaDetalle', 'DATOSSOCIO', false);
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
        rqConsulta.CODIGOCONSULTA = 'CONSULTADATOSSOCIO';
        rqConsulta.cpersona = this.mcampos.cpersona;
        rqConsulta.identificacion = this.mcampos.identificacion;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        this.informacionGeneralSocioComponent.mostrardatos = false;
                        return;
                    } else {
                        this.informacionGeneralSocioComponent.mostrardatos = true;
                    }
                    this.datosjson = resp.DATOSSOCIO;
                    this.asignarDatosSocio();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }


    /**
     * asignarDatosFuncionario
     */
    public asignarDatosSocio() {
        this.socioComponent.registro.pk = this.mcampos.cpersona;
        this.socioComponent.registro.csocio = this.datosjson.csocio;
        this.socioComponent.registro.segmentopersonacdetalle = this.datosjson.segmentopersonacdetalle;
    }

    private fijarFiltrosConsulta() {
        this.socioComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.socioComponent.validaFiltrosRequeridos();
    }

    /*
    validaFiltrosConsulta(): boolean {
        return this.socioComponent.validaFiltrosRequeridos();
    } */

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        //this.socioComponent.postQuery(resp);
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
            this.rqMantenimiento.cpersona = this.mcampos.cpersona;
            this.rqMantenimiento.csocio = this.socioComponent.registro.csocio;
            this.rqMantenimiento.segmentopersona = this.socioComponent.registro.segmentopersonacdetalle;
            this.lmantenimiento = []; // Encerar Mantenimiento
            this.crearDtoMantenimiento();
            super.grabar();
        } else {
            this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
        }
    }


    /*
    
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  } */

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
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


    validaGrabar() {
        return this.socioComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        this.socioComponent.postCommit(resp, this.getDtoMantenimiento(this.socioComponent.alias));
        this.rqMantenimiento.cmodulo = this.mod;
        this.rqMantenimiento.ctransaccion = this.tran;
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.mcampos.npersona = reg.registro.nombre;
            this.socioComponent.registro.mdatos.identificacion = reg.registro.identificacion;
            this.socioComponent.registro.mdatos.nombre = reg.registro.nombre;
            this.consultar();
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
