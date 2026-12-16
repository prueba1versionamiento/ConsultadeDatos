import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SelectItem } from "primeng/api";
import { LovPersonasComponent } from "../../../personas/lov/personas/componentes/lov.personas.component";
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: "app-jefe-ofi",
    templateUrl: "jefeOfiArea.html",
    standalone: true,
    imports: [SharedModule, LovPersonasComponent],
})
export class JefeOfiAreaComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    public lroles: SelectItem[] = [{ label: "...", value: null }];
    public lareas: SelectItem[] = [{ label: "...", value: null }];
    public lsucursales: SelectItem[] = [{ label: "...", value: null }];
    public lagencias: SelectItem[] = [{ label: "...", value: null }];
    public lagenciastotal: SelectItem[] = [{ label: "...", value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, "TgenAreaJefe", "AREAJEFE", false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() { }

    crearNuevo() {
        if (this.estaVacio(this.mfiltrosigual.pk_carea)) {
            this.mostrarMensajeError("ÁREA REQUERIDA");
            return;
        }
        super.crearNuevo();
        this.registro.pk.ccompania =
            this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.pk.carea = this.mfiltrosigual.pk_carea;
        this.registro.optlock = 0;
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
        this.cambiarSucursal(registro.pk.csucursal);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "t.pk.csucursal, t.pk.cagencia",
            this.mfiltros,
            this.mfiltrosesp,
            this.mfiltrosigual
        );
        consulta.addSubquery(
            "TgenSucursal",
            "nombre",
            "nsucursal",
            "i.pk.csucursal = t.pk.csucursal and i.pk.ccompania = t.pk.ccompania"
        );
        consulta.addSubquery(
            "TgenAgencia",
            "nombre",
            "nagencia",
            "i.pk.cagencia = t.pk.cagencia and i.pk.csucursal = t.pk.csucursal and i.pk.ccompania = t.pk.ccompania"
        );
        consulta.addSubquery(
            "TsegRol",
            "nombre",
            "nrol",
            "i.pk.crol = t.pk.crolautorizador"
        );
        consulta.addSubquery(
            "TperPersonaDetalle",
            "nombre",
            "npersona",
            "i.pk.ccompania = t.pk.ccompania and i.pk.cpersona = t.cpersona"
        );

        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() { }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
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

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = "N";
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.mdatos.npersona = reg.registro.nombre;
            this.registro.cpersona = reg.registro.cpersona;
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const consultaArea = super.crearConsulta(
            "TgenArea",
            "Y",
            "t.nombre",
            {},
            {},
            { "activo": 1 }
        );
        consultaArea.cantidad = 200;
        this.addConsultaCatalogos(
            "AREA",
            consultaArea,
            this.lareas,
            super.llenaListaCatalogo,
            "pk.carea"
        );

        const consultaSucursal = super.crearConsulta(
            "TgenSucursal",
            "Y",
            "t.nombre",
            {},
            {}
        );
        consultaSucursal.cantidad = 300;
        this.addConsultaCatalogos(
            "SUCURSAL",
            consultaSucursal,
            this.lsucursales,
            super.llenaListaCatalogo,
            "pk.csucursal"
        );

        const consultaAgencia = super.crearConsulta(
            "TgenAgencia",
            "Y",
            "t.nombre",
            {},
            {}
        );
        consultaAgencia.cantidad = 300;
        this.addConsultaCatalogos(
            "AGENCIA",
            consultaAgencia,
            this.lagenciastotal,
            super.llenaListaCatalogo
        );

        const consultaRol = super.crearConsulta(
            "TsegRol",
            "Y",
            "t.nombre",
            { activo: true },
            {}
        );
        consultaRol.cantidad = 300;
        this.addConsultaCatalogos(
            "ROL",
            consultaRol,
            this.lroles,
            super.llenaListaCatalogo,
            "pk.crol"
        );

        this.ejecutarConsultaCatalogos();
    }

    cambiarSucursal(csucursal: any) {
        this.fijarListaAgencias(Number(csucursal));
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        this.lagencias.push({ label: "...", value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (
                    reg !== undefined &&
                    reg.value !== "" &&
                    reg.value !== null &&
                    reg.value.csucursal === Number(csucursal)
                ) {
                    this.lagencias.push({
                        label: reg.label,
                        value: reg.value.cagencia,
                    });
                }
            }
        }
    }
}
