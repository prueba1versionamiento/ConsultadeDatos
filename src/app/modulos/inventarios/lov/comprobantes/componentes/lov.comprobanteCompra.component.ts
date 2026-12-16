import { SelectItem } from "primeng/api";
import { Component, OnInit, Output, EventEmitter, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { AlertService } from "@cima/libreria/servicios/cima-lib-alert.service";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { LovUsuariosComponent } from "@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component";
import { LovProveedoresComponent } from "@cima/modulos/proveedores/lov/proveedores/componentes/lov.proveedores.component";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-lov-comprobante-compra",
    templateUrl: "lov.comprobanteCompra.html",
    standalone: true,
    imports: [SharedModule, LovProveedoresComponent, LovUsuariosComponent]
})
export class LovComprobanteCompraInventarioComponent extends BaseComponent
    implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild("lovProveedor", { static: false })
    public lovProveedor: LovProveedoresComponent;

    @ViewChild("lovUsuario", { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @Output() eventoLov = new EventEmitter();

    displayLov = false;

    public lsucursales: SelectItem[] = [{ label: "...", value: null }];

    public lestadotodos: SelectItem[] = [{ label: "...", value: null }];

    public lestado: SelectItem[] = [{ label: "...", value: null }];

    constructor(router: Router, appService: AppService, public alertService: AlertService) {
        super(router, appService, "TadqFactura", "TADQFACTURA", false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";
        this.consultarCatalogos();
    }

    consultar() {
        if (!this.estaVacio(this.mcampos.fcomprobante)) {
            this.mfiltrosigual.fcomprobante = this.fechaToInteger(this.mcampos.fcomprobante);
        } else {
            delete this.mfiltrosigual.fcomprobante;
        }

        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, "Y", "t.pk", this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery("TperPersonaDetalle", "nombre", "nproveedor", "i.pk.cpersona = t.cpersonaproveedor");
        consulta.addSubquery("TgenSucursal", "nombre", "nsucursal", "i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.csucursal");
        consulta.addSubquery("TgenAgencia", "cestablecimiento", "cestablecimiento", "i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.csucursal and i.pk.cagencia = t.cagencia");
        consulta.addSubquery("TtrbTipoComprobante", "nombre", "ntipocomprobante", "i.pk = t.ctipocomprobante");
        consulta.cantidad = 15;
        this.addConsulta(consulta);
        return consulta;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.lmantenimiento = [];
        super.grabar();
    }

    public postCommit(resp: any) {
        this.enproceso = false;
        this.consultar();
    }

    public seleccionaRegistro(evento) {
        this.eventoLov.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta("TgenSucursal", "Y", "t.pk.csucursal", {}, {});
        consultaSucursal.cantidad = 1000;
        this.addConsultaCatalogos("SUCURSAL", consultaSucursal, this.lsucursales, super.llenaListaCatalogo, "pk.csucursal");

        this.ejecutarConsultaCatalogos();
    }

    mostrarLovProveedor(): void {
        this.lovProveedor.isValidaProveedor = false;
        this.lovProveedor.showDialog();
    }

    fijarLovProveedorSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.npersona = reg.registro.nombre;
            this.mfiltros.cpersonaproveedor = reg.registro.cpersona;
            this.consultar();
        }
    }

    limpiarFiltroProveedor() {
        delete this.mcampos.npersona;
        delete this.mfiltros.cpersonaproveedor;
        this.consultar();
    }

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.npersonausuario = reg.registro.mdatos.npersona;
            this.mfiltros.cusuarioing = reg.registro.mdatos.cusuario;
            this.consultar();
        }
    }

    limpiarFiltroUsuario() {
        delete this.mcampos.npersonausuario;
        delete this.mfiltros.cusuarioing;
        this.consultar();
    }

    setearLsucursalesLovUsuario(lsucursales: any) {
        this.lovUsuarios.lsucursales = lsucursales;
    }

}
