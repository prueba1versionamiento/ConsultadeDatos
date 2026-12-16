import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { LovBpmProcesosComponent } from "@cima/modulos/bpm/lov/bpmprocesos/componentes/lov.bpmProcesos.component";
import { LovModulosComponent } from "@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component";
import { LovProductoComponent } from "@cima/modulos/generales/lov/producto/componentes/lov.producto.component";
import { LovTipoProductoComponent } from "@cima/modulos/generales/lov/tipoproducto/componentes/lov.tipoProducto.component";
import { LovCategoriaProdComponent } from "@cima/modulos/generales/lov/categoriaprod/componentes/lov.categoriaProd.component";
import { LovUsuariosComponent } from "@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component";
import { environment } from "src/environments/environment";
import { LovBpmTipoTareaComponent } from "@cima/modulos/bpm/lov/bpmtipotarea/componentes/lov.bpmTipoTarea.component";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-tarea-delegar-tarea",
    templateUrl: "tramiteDelegarTarea.html",
    standalone: true,
    imports: [SharedModule, LovModulosComponent, LovProductoComponent, LovTipoProductoComponent,
        LovUsuariosComponent, LovCategoriaProdComponent, LovBpmTipoTareaComponent]
})
export class TramiteDelegarTareaComponent extends BaseComponent implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(LovBpmProcesosComponent, { static: false })
    lovProcesos: LovBpmProcesosComponent;

    @ViewChild(LovModulosComponent, { static: false })
    private lovModulo: LovModulosComponent;

    @ViewChild(LovProductoComponent, { static: false })
    private lovProducto: LovProductoComponent;

    @ViewChild(LovTipoProductoComponent, { static: false })
    private lovTipoProducto: LovTipoProductoComponent;

    @ViewChild(LovCategoriaProdComponent, { static: false })
    private lovCatProd: LovCategoriaProdComponent;

    @ViewChild("lovusuario", { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild("lovusuariodestino", { static: false })
    private lovusuariodestino: LovUsuariosComponent;

    @ViewChild(LovBpmTipoTareaComponent, { static: false })
    private lovTipoTarea: LovBpmTipoTareaComponent;

    public tareasPorUsuario: any = [];

    private mfiltrostramite = {};

    public ldistribtotal: any;

    public ldistribdetalle: any;

    public mostrarDialogDistrib = false;

    private lestados: any[] = [
        { estado: "D", nombre: "DISPONIBLE" },
        { estado: "P", nombre: "PROCESO" },
        { estado: "F", nombre: "FINALIZADA" },
        { estado: "R", nombre: "RESERVADA" }
    ]

    constructor(router: Router, appService: AppService) {
        super(router, appService, "ABSTRACT", "DELEGATAREA", false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.mfiltros.cusuario = null;
    }

    ngAfterViewInit() { }

    actualizar() {
        this.delegarTarea();
    }

    cancelar() {
        super.cancelar();
        this.mcampos.cusuariodestino = null;
        this.mcampos.npersonadest = null;
        this.mcampos.observaciondelegar = null;
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.mfiltrostramite = {};
        // if (!this.estaVacio(this.mfiltros.cproceso)) {
        //     this.mfiltrosbpm["ct.cproceso"] = this.mfiltros.cproceso;
        // }
        // if (!this.estaVacio(this.mfiltros.cdeftarea)) {
        //     this.mfiltrosbpm["ct.ctareadefinicion"] = this.mfiltros.cdeftarea;
        // }

        if (!this.estaVacio(this.mfiltros.cinstanciaproceso)) {
            this.mfiltrostramite['idtramite'] = Number(this.mfiltros.cinstanciaproceso);
        }
        if (!this.estaVacio(this.mfiltros.identificacion)) {
            this.mfiltrostramite['identificacion'] = this.mfiltros.identificacion;
        }
        if (this.mfiltros.fmaximaejecucion != null) {
            this.mfiltrostramite['fmaximaejecucion'] = this.fechaToInteger(this.mfiltros.fmaximaejecucion);
        }
        if (!this.estaVacio(this.mfiltros.cmodulo)) {
            this.mfiltrostramite['cmoduloproducto'] = this.mfiltros.cmodulo;
        }
        if (!this.estaVacio(this.mfiltros.cproducto)) {
            this.mfiltrostramite['cproducto'] = this.mfiltros.cproducto;
        }
        if (!this.estaVacio(this.mfiltros.ctipoproducto)) {
            this.mfiltrostramite['ctipoproducto'] = this.mfiltros.ctipoproducto;
        }

        if (!this.estaVacio(this.mfiltros.ctipotramite)) {
            this.mfiltrostramite["ctipotramite"] = this.mfiltros.ctipotramite;
        }
        if (!this.estaVacio(this.mfiltros.ctipotarea)) {
            this.mfiltrostramite["ctipotarea"] = this.mfiltros.ctipotarea;
        }

        this.rqConsulta.mdatos.cusuariotareas = this.mfiltros.cusuario;
        this.rqConsulta.mdatos.CODIGOCONSULTA = "TAREAS-USUARIO-TRAMITE";
        this.rqConsulta.mdatos.mfiltrostramite = this.mfiltrostramite;
        super.consultar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mfiltros.cusuario) && this.estaVacio(this.mfiltrostramite)) {
            this.mostrarMensajeError("FILTRO DE CONSULTA REQUERIDO");
            return false;
        }
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod !== "OK") {
            return;
        }
        this.tareasPorUsuario = resp.TAREASUSUARIO;
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        // super.grabar();
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === "OK") {
            this.enproceso = false;

            this.mcampos.observaciondelegar = null;
            this.mcampos.cusuariodestino = null;
            this.mcampos.npersonadest = null;

            this.cancelar();
            this.limpiamsgprevios = false;
            this.consultar();
        }
    }

    verificaDelegar() {
        const ltareas = [];
        for (let i = 0; i < this.tareasPorUsuario.length; i++) {
            const item = this.tareasPorUsuario[i];
            if (item.seleccionado) {
                ltareas.push(item);
            }
        }
        if (ltareas.length <= 0) {
            this.mostrarMensajeError("NO HA SELECCIONADO NINGUNA TAREA");
            return;
        }
        this.mostrarDialogoGenerico = true;
    }

    public delegarTarea() {
        const ltareas = [];
        for (let i = 0; i < this.tareasPorUsuario.length; i++) {
            const item = this.tareasPorUsuario[i];
            if (item.seleccionado) {
                ltareas.push(item);
            }
        }
        this.rqMantenimiento["ltareas"] = ltareas;
        this.rqMantenimiento["cusuariodestino"] = this.mcampos.cusuariodestino;
        this.rqMantenimiento["observaciondelegar"] = this.mcampos.observaciondelegar;
        super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    consultaDistribucionTareas() {
        this.mostrarDialogDistrib = true;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = "DISTRIB-TAREAS-USUARIO";
        this.appService.dtoServicios
            .ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_TRAMITES_API })
            .subscribe(
                (resp) => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== "OK") {
                        return;
                    }
                    this.ldistribtotal = resp.LDISTRIBTOTAL;
                    this.ldistribdetalle = resp.LDISTRIBDETALLE;
                }, (error) => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            );
    }

    mostrarLovModulo(): void {
        this.lovModulo.isBpm = true;
        this.lovModulo.showDialog();
        if (!this.lovModulo.consulto) {
            this.lovModulo.consultar();
        }
    }

    fijarLovModuloSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cmodulo = reg.registro.pk;
            this.mcampos.nmodulo = reg.registro.nombre;

            this.mcampos.ncategoria = null;
            this.mfiltros.ccategoria = null;
            this.mcampos.nproducto = null;
            this.mfiltros.cproducto = null;
            this.mcampos.ntipoproducto = null;
            this.mfiltros.ctipoproducto = null;
        }
        this.lovCatProd.mfiltrosigual.pk_cmodulo = this.mfiltros.cmodulo;
        this.lovCatProd.consultar();
    }

    consultoCatProd(reg: any) {
        this.mcampos.existecat = reg.existe;
        if (reg.existe) {
            this.mostrarLovCatProd();
        } else {
            // this.mostrarLovProducto();
        }
    }

    mostrarLovCatProd(): void {
        if (this.estaVacio(this.mfiltros.cmodulo)) {
            this.mostrarMensajeError("MÓDULO REQUERIDO");
            return;
        }
        this.lovCatProd.showDialog();
    }

    fijarLovCatProdSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.ccategoria = reg.registro.pk.ccategoria;
            this.mcampos.ncategoria = reg.registro.nombre;

            this.mcampos.nproducto = null;
            this.mfiltros.cproducto = null;
            this.mcampos.ntipoproducto = null;
            this.mfiltros.ctipoproducto = null;
        }
        // this.mostrarLovProducto();
    }

    mostrarLovProducto(): void {
        if (this.estaVacio(this.mfiltros.cmodulo)) {
            this.mostrarMensajeError("MÓDULO REQUERIDO");
            return;
        }
        if (this.mcampos.existecat && this.estaVacio(this.mfiltros.ccategoria)) {
            this.mostrarMensajeError("CATEGORÍA REQUERIDA");
            return;
        }
        this.lovProducto.showDialog(this.mfiltros.cmodulo);
        this.lovProducto.consultar();
    }

    fijarLovProducto(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nproducto = reg.registro.nombre;
            this.mfiltros.cmodulo = reg.registro.pk.cmodulo;
            this.mfiltros.cproducto = reg.registro.pk.cproducto;

            this.mcampos.ntipoproducto = null;
            this.mfiltros.ctipoproducto = null;
        }
    }

    mostrarLovTipoProducto(): void {
        if (this.estaVacio(this.mfiltros.cmodulo)) {
            this.mostrarMensajeError("MÓDULO REQUERIDO");
            return;
        }
        if (this.estaVacio(this.mfiltros.cproducto)) {
            this.mostrarMensajeError("PRODUCTO REQUERIDO");
            return;
        }
        this.lovTipoProducto.showDialog(
            this.mfiltros.cmodulo,
            this.mfiltros.cproducto
        );
        this.lovTipoProducto.consultar();
    }

    fijarLovTipoProducto(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.ntipoproducto = reg.registro.nombre;
            this.mfiltros.ctipoproducto = reg.registro.pk.ctipoproducto;
        }
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    mostrarLovUsuarioDest(): void {
        // this.lovusuarios.mfiltros.usuariobpm = true;
        this.lovusuariodestino.showDialog();
    }

    fijarLovUsuarioDestSelec(reg: any): void {
        if (reg.registro !== undefined) {
            if (reg.registro.mdatos.cusuario === this.registro.cusuario) {
                this.mostrarMensajeError("EL USUARIO DESTINO NO DEBE SER EL MISMO USUARIO ASIGNADO DE LA TAREA");
                return;
            }
            this.mcampos.cusuariodestino = reg.registro.mdatos.cusuario;
            this.mcampos.npersonadest = reg.registro.mdatos.npersona;
        }
    }

    mostrarLovTipoTarea(): void {
        if (this.estaVacio(this.mfiltros.cmodulo)) {
            this.mostrarMensajeError("MÓDULO REQUERIDO");
            return;
        }
        this.lovTipoTarea.mcampos.cmodulo = this.mfiltros.cmodulo;
        this.lovTipoTarea.consultar();
        this.lovTipoTarea.showDialog();
    }

    fijarLovTipoTareaSelect(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.ntipotarea = reg.registro.nombre;
            this.mfiltros.ctipotarea = reg.registro.pk;
            this.mfiltros.ctipotramite = reg.registro.ctipotramite;
        }
    }

    public mostrarEstado(estado: String): String {
        const [valor] = this.lestados.filter(o => { return o.estado == estado })
        return this.estaVacio(valor) ? "" : valor.nombre;
    }

}
