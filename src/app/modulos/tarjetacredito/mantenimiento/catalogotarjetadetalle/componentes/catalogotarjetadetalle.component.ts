import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { LovCatalogoComponent } from "../../../lov/lovcatalogo/componentes/lov.catalogo.component";
import { ItcrCatalogo } from "@cima/modulos/tarjetacredito/interfaces/tcrcatalogo.interface";
import { SharedModule } from '../../../../../util/shared/shared.module';
@Component({
    selector: "app-catalogo-tarjeta-detalle",
    templateUrl: "catalogotarjetadetalle.html",
    standalone: true,
    imports: [SharedModule, LovCatalogoComponent],
})
export class CatalogoTarjetaDetalleComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    habilitar: boolean = false;

    @ViewChild(LovCatalogoComponent, { static: true })
    lovCatalogoTarjeta: LovCatalogoComponent;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TcrCatalogoDetalle",
            "CARCATALOGODETALLE",
            false,
            true
        );
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultar();
    }

    ngAfterViewInit() { }

    crearNuevo() {
        super.crearNuevo();
        this.habilitar = false;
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
        this.habilitar = true;
    }

    selectCatalogoPadre(data: ItcrCatalogo) {
        this.registro.pk.ccatalogo = data.pk;
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.rqConsulta.consulta = {
            CARCATALOGODETALLE: {
                lista: true,
                query: "Select t from TcrCatalogoDetalle t where t.estado = 1",
            },
        };
        this.rqConsulta.CODIGOCONSULTA = "CONSULTACFDBATCH";
    }

    public fijarFiltrosConsulta() { }

    showDialogLovCatalogoTarjeta() {
        this.lovCatalogoTarjeta.showDialog();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.lregistros = [];
        super.postQueryEntityBean(resp);
        if (resp.cod === "OK") {
            this.lregistros = resp.CARCATALOGODETALLE;
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = [];
        this.crearDtoMantenimiento();
        let listamantenimineto = [];
        if (this.lmantenimiento.length > 0) {
            this.lmantenimiento.forEach((dtoMantenimiento) => {
                let objMantenimiento = {};
                objMantenimiento["bean"] = dtoMantenimiento.mantenimiento.bean;
                objMantenimiento["linsertar"] =
                    dtoMantenimiento.mantenimiento.ins;
                objMantenimiento["lmodificar"] =
                    dtoMantenimiento.mantenimiento.upd;
                objMantenimiento["leliminar"] =
                    dtoMantenimiento.mantenimiento.del;
                if (
                    dtoMantenimiento.mantenimiento.ins.length > 0 ||
                    dtoMantenimiento.mantenimiento.upd.length > 0 ||
                    dtoMantenimiento.mantenimiento.del.length > 0
                )
                    listamantenimineto.push(objMantenimiento);
            });

            this.lmantenimiento = [];
        }
        if (listamantenimineto.length > 0) {
            this.rqMantenimiento.mantenimiento = listamantenimineto;
            this.rqMantenimiento.cmodulocfdbatch = 5;
            this.rqMantenimiento.ctransaccioncfdbatch = 1;
            super.grabar();
        } else {
            this.mostrarMensajeError("NO EXISTE MANTENIMIENTO A REALIZAR");
        }
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === "OK") {
            this.consultar();
        }
    }
}
