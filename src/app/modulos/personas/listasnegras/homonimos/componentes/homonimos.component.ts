import {
    Component,
    OnInit,
    AfterViewInit,
    ViewChild,
    ElementRef,
} from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SelectItem } from "primeng/api";
import { JasperComponent } from "@cima/util/componentes/jasper/componentes/jasper.component";
import { LovCatalogosDetalleComponent } from "@cima/modulos/generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component";

@Component({
    selector: "app-homonimos",
    templateUrl: "homonimos.html",
    standalone: false
})
export class PuntoEmisionComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;
    @ViewChild("tblapagos", { static: false })
    public jasper: JasperComponent;

    @ViewChild(LovCatalogosDetalleComponent, { static: false })
    private lovCatalogosDetalle: LovCatalogosDetalleComponent;

    public lroles: SelectItem[] = [{ label: "...", value: null }];
    public lareas: SelectItem[] = [{ label: "...", value: null }];
    public lsucursales: SelectItem[] = [{ label: "...", value: null }];
    public lagencias: SelectItem[] = [{ label: "...", value: null }];
    public lagenciastotal: SelectItem[] = [{ label: "...", value: null }];

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TvenPuntoEmision",
            "TFACPUNTOEMISION",
            false,
            false
        );
        this.componentehijo = this;
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() { }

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

    public ejecutarCons(event) {
        this.consultar();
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
            "i.pk.crol = t.crolautorizador"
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
    mostrarLovCatalogoDetalle(): void {
        this.lovCatalogosDetalle.mfiltros.cdetalle = "%";
        this.lovCatalogosDetalle.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovCatalogoDetalleSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.mdatos.ncatalogodetalle = reg.registro.nombre;
            this.registro.ccatalogodetalle = reg.registro.cdetalle;
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta(
            "TgenSucursal",
            "Y",
            "t.nombre",
            {},
            {}
        );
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
        this.addConsultaCatalogos(
            "AGENCIA",
            consultaAgencia,
            this.lagenciastotal,
            super.llenaListaCatalogo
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
