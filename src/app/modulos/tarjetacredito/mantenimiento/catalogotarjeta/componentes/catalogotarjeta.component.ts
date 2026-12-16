import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SelectItem } from "primeng/api";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-catalogo-tarjeta",
    templateUrl: "catalogotarjeta.html",
    standalone: true,
    imports: [SharedModule]
})
export class CatalogoTarjetaComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    habilitar: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, "TcrCatalogo", "CARCATALOGO", false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultar();
    }

    ngAfterViewInit() { }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk = "";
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

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.rqConsulta.consulta = {
            CARCATALOGO: {
                lista: true,
                query: "Select t from TcrCatalogo t where t.estado = 1",
            },
        };
        this.rqConsulta.CODIGOCONSULTA = "CONSULTACFDBATCH";
    }

    public fijarFiltrosConsulta() { }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.lregistros = [];
        super.postQueryEntityBean(resp);
        if (resp.cod === "OK") {
            this.lregistros = resp.CARCATALOGO;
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

    seleccionarTodos() {
        // for (const i in this.lregistros) {
        //     if (this.lregistros.hasOwnProperty(i)) {
        //         this.lregistros[i].recibeplastico = this.todos;
        //     }
        // }
    }
}
