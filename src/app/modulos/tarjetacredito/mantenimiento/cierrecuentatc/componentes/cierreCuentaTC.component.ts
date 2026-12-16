import { Component, OnInit, ViewChild } from "@angular/core";
import { NgForm } from "@angular/forms";
import { Router } from "@angular/router";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SelectItem } from "primeng/api";
import { environment } from "src/environments/environment.prod";
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovOperacionTarjetaComponent } from '../../../lov/operacion/componentes/lov.operacionTarjeta.component';


@Component({
    selector: "app-cierre-cuenta-tc",
    templateUrl: "cierreCuentaTC.html",
    standalone: true,
    imports: [SharedModule, LovOperacionTarjetaComponent],
})
export class CierreCuentaTCComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

    public lmotivocierre: SelectItem[] = [{ label: '...', value: null }];
    mostrarGrabar = true;
    public cpersona = 0;
    public habilitarmotivo: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, "TtcrOperacion", "TARJETA", true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        super.init();
        this.consultarCatalogos();
    }

    actualizar() {

    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }
    public crearDtoConsulta() {
        this.mfiltros = {};
        this.mfiltros.pk = this.mcampos.coperacion;
        this.mfiltrosesp = {};
        const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, {});
        this.addConsulta(consulta);

        return consulta;

    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod === 'OK') {

        }
        this.consultarValoresTC();
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        if (!this.grabo) {
            if (this.estaVacio(this.registro.cdetalle)) {
                this.mostrarMensajeError("DEBE SELECCIONAR UN MOTIVO DE CIERRE PARA CONTINUAR");
                return;
            }
            this.rqMantenimiento.motivocierre = this.registro.cdetalle;
            this.rqMantenimiento.codcatalogo = 9465;
            this.rqMantenimiento.cpersona = this.mcampos.cpersona;
            this.rqMantenimiento.coperacion = this.mcampos.coperacion;
            super.grabar();
        } else {
            this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
        }
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    fijarLovOperacionSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.cpersona = reg.registro.cpersona;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.consultar();
    }

    /**
     * La consulta se ejecuta en lov de operaciones de tarjeta de credito.
     */
    public manejarDatosLovOperacionPlazo(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.limpiarMensajes();
        this.cpersona = resp.OPERACION[0].cpersona;
        this.mcampos.coperacion = resp.TTCROPERACION[0].coperacion;
        this.consultar();
    }


    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaMotivo = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9465, activo: true });
        consultaMotivo.cantidad = 100;
        this.addConsultaCatalogos('MOTIVOCIERRETC', consultaMotivo, this.lmotivocierre, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    consultarValoresTC() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONSULTA360_CONS';
        rqConsulta.cpersona = !this.estaVacio(this.mcampos.cpersona) ? this.mcampos.cpersona : this.cpersona;
        rqConsulta.otrasrelaciones = true;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        this.habilitarmotivo = false;
                        return;
                    }
                    this.habilitarmotivo = true;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }
}


