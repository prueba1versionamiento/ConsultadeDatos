import { SelectItem } from "primeng/api";
import {
    Component,
    OnInit,
    Output,
    EventEmitter,
    ViewChild,
    Input,
} from "@angular/core";
import { Router } from "@angular/router";
import { AlertService } from "@cima/libreria/servicios/cima-lib-alert.service";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { LovProveedorComponent } from "@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component";
import { LovUsuariosComponent } from "@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component";
import { SharedModule } from "@cima/util/shared/shared.module";
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';

@Component({
    selector: "app-lov-orden-compra",
    templateUrl: "lov.ordenCompra.html",
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovOrdenCompraComponent extends BaseComponent implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild("lovProveedor", { static: false })
    public lovProveedores: LovProveedorComponent;

    @ViewChild("lovUsuario", { static: false })
    public lovUsuarios: LovUsuariosComponent;

    @Output() eventoLov = new EventEmitter();

    displayLov = false;

    public lsucursales: SelectItem[] = [{ label: "...", value: null }];

    public lestado: SelectItem[] = [{ label: "...", value: null }];

    constructor(
        router: Router,
        appService: AppService,
        public alertService: AlertService
    ) {
        super(router, appService, "TadqOrdenCompra", "TADQORDENCOMPRA", false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";
        this.consultarCatalogos();
    }

    consultar() {
        if (!this.estaVacio(this.mcampos.fingreso)) {
            this.mfiltrosigual.fingreso = this.fechaToInteger(
                this.mcampos.fingreso
            );
        } else {
            delete this.mfiltrosigual.fingreso;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "t.pk",
            this.mfiltros,
            this.mfiltrosesp,
            this.mfiltrosigual
        );
        consulta.addSubquery(
            "TperPersonaDetalle",
            "nombre",
            "nproveedor",
            "i.pk.cpersona = t.cpersonaproveedor"
        );
        consulta.addSubquery(
            "TgenSucursal",
            "nombre",
            "nsucursal",
            "i.pk.csucursal = t.csucursal"
        );
        consulta.addSubquery(
            "TadqEstadoOrden",
            "nombre",
            "nestado",
            "i.pk = t.cestadoorden"
        );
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

        const consultaSucursal = super.crearConsulta(
            "TgenSucursal",
            "Y",
            "t.pk.csucursal",
            {},
            {}
        );
        consultaSucursal.cantidad = 1000;
        this.addConsultaCatalogos(
            "SUCURSAL",
            consultaSucursal,
            this.lsucursales,
            super.llenaListaCatalogo,
            "pk.csucursal"
        );

        const consEstado = super.crearConsulta(
            "TadqEstadoOrden",
            "Y",
            "t.nombre",
            {},
            {}
        );
        consEstado.cantidad = 100;
        this.addConsultaCatalogos(
            "ESTADO",
            consEstado,
            this.lestado,
            super.llenaListaCatalogo,
            "pk"
        );

        this.ejecutarConsultaCatalogos();
    }

    mostrarLovProveedor(): void {
        this.lovProveedores.rqConsulta.mdatos.isProveedor = true;
        this.lovProveedores.showDialog();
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
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.consultar();
        }
    }

    limpiarFiltroUsuario() {
        delete this.mcampos.npersonausuario;
        delete this.mfiltros.cusuario;
        this.consultar();
    }
}
