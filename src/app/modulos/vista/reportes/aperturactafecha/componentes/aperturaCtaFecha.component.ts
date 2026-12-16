import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { AfterViewInit } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';

@Component({
    selector: 'app-apertura-cta',
    templateUrl: 'aperturaCtaFecha.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent]
})
export class AperturaCtaFechaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovusuarios: LovUsuariosComponent;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lSucursalesOriginal: SelectItem[] = [];
    public lSucursales2Original: SelectItem[] = [];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public todasLasSucursales = true;
    public lestados: SelectItem[] = [{ label: '...', value: null }];
    public cestadosseleccionados: SelectItem[] = [];
    public ltipoproducto: SelectItem[];
    public lproductoAhorro: SelectItem[] = [{ label: 'TODOS', value: { ctipoprod: 0, cprod: 0 } }];
    public todosestados = true;

    public permitirTodo = false;
    public permitirAgencia = false;

    mfiltros: any = {
        finicio: null,
        ffin: null
    };

    maxDateHasta: Date | null = null;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'APERTURACTA', false, false);
        this.lestados.push({ label: 'SOCIO', value: 1 })
        this.lestados.push({ label: 'CLIENTE', value: 0 })
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        if (this.tran != 612) {
            this.mcampos.finicio = this.fechaactual;
            this.mcampos.ffin = this.fechaactual;
            this.mcampos.fproceso = this.fechaactual;
        }

    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }
    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
        }
    }
    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == 'OK') {

            if (typeof (resp.REPORTEPERMITIRAGENCIA) != "undefined") {
                let rolesAccionesAgencia = resp.REPORTEPERMITIRAGENCIA.texto != null ? resp.REPORTEPERMITIRAGENCIA.texto : "";
                let listaRolesPermitidosAgencia = rolesAccionesAgencia.split(",");
                listaRolesPermitidosAgencia.forEach(rol => {
                    if (rol == this.appService.crol) {
                        this.permitirAgencia = true;
                    }
                });
            }

            if (typeof (resp.REPORTEPERMITIRTODO) != "undefined") {
                let rolesAccionesTodo = resp.REPORTEPERMITIRTODO.texto != null ? resp.REPORTEPERMITIRTODO.texto : "";
                let listaRolesPermitidosTodo = rolesAccionesTodo.split(",");
                listaRolesPermitidosTodo.forEach(rol => {
                    if (rol == this.appService.crol) {
                        this.permitirTodo = true;
                    }
                });
            }

            if (typeof (resp.PRODUCTOAHORRO) != "undefined") {
                this.ltipoproducto = resp.PRODUCTOAHORRO;
                for (const i in this.ltipoproducto) {
                    if (this.ltipoproducto.hasOwnProperty(i)) {
                        const reg: any = this.ltipoproducto[i];
                        if (reg !== undefined && !this.estaVacio(reg.nombre) && (reg.pk.cproducto == 1 || reg.pk.cproducto == 3 || (reg.pk.cproducto == 2 && reg.pk.ctipoproducto == 2))) {
                            this.lproductoAhorro.push({ label: reg.nombre, value: { ctipoprod: reg.pk.ctipoproducto, cprod: reg.pk.cproducto } });
                        }
                    }
                }
            }
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }


    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        if (!this.permitirTodo && this.permitirAgencia) {
            this.lovusuarios.mostrarSucursal = false;
            this.lovusuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.lovusuarios.consultar();
        }
        this.lovusuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, false);

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();

        const mfiltroparametrosReporteTodo = {
            't.pk.codigo =': "'REPORTEPERMITIRTODO'"
        };
        const consultaParamReporteTodo = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mfiltroparametrosReporteTodo);
        this.addConsultaPorAlias('REPORTEPERMITIRTODO', consultaParamReporteTodo);

        const mfiltroparametrosReporteAgencia = {
            't.pk.codigo =': "'REPORTEPERMITIRAGENCIA'"
        };
        const consultaParamReporteAgencia = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mfiltroparametrosReporteAgencia);
        this.addConsultaPorAlias('REPORTEPERMITIRAGENCIA', consultaParamReporteAgencia);

        const mfiltrosTipoProd: any = { 'pk_cmodulo': 5 };
        const consultaProductoAhorro = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', mfiltrosTipoProd, {});
        consultaProductoAhorro.cantidad = 50;
        this.addConsultaPorAlias('PRODUCTOAHORRO', consultaProductoAhorro);

        super.consultar();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
    }

    // Actualiza sucursal de inicio y fin.
    public actualizarTodasSucursales() {
        this.cambiarTodas();
    }

    cambiarTodas(): void {

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) === Number(this.mcampos.sucinicio)) {
                this.lsucursales[i].label = 'TODAS';
                return;
            }
        });

        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lSucursales2Original.forEach(a => {
            this.lsucursales2.push({ label: a.label, value: a.value });
        }
        );

        this.lsucursales2.forEach((a, j) => {
            if (Number(a.value) === Number(this.mcampos.sucfin)) {
                this.lsucursales2[j].label = 'TODAS';
                return;
            }
        });
    }
    public todosEstado() {
        if (this.todosestados) {
            this.cestadosseleccionados = null;
        }
    }

    public seleccionaEstado(cestado: any) {
        if (this.cestadosseleccionados.length === this.lestados.length) {
            this.todosestados = true;
        } else {
            this.todosestados = false;
        }
    }
    fijarListaAgencias(csucursal: any) {

        this.lagencias = [];
        if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null)
            this.mcampos.ageinicio = 1;
        else
            this.mcampos.ageinicio = null;
        this.lagencias.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
        this.consultar();
    }

    hasta(): void {

        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) >= Number(this.mcampos.sucinicio)) {
                this.lsucursales2.push({ label: a.label, value: a.value });
            }
        });

    }

    public llenarEstados(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null,): any {
        super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);

        componentehijo.todosestados = true;
        componentehijo.todosEstado();
    }

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '5/apertura_cuentas_fechas.jasper';
        this.jasper.nombreArchivo = 'APERTURA_CTA_FECHAS';
        // Agregar parametros
        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasper.parametros.estadopersona = this.todosestados ? '-1' : this.cestadosseleccionados.toString();

        if (!this.todasLasSucursales) {
            if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
                this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
            } else {
                this.jasper.parametros.csucursalope = 0;
            }
            if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
                this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
            } else {
                this.jasper.parametros.cagenciaope = 0;
            }
            if (!this.permitirTodo || !this.permitirAgencia) {
                if (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) {
                    this.jasper.parametros.cpersonausuario = this.mfiltros.cpersona;
                } else {
                    this.jasper.parametros.cpersonausuario = 0;
                }
            } else {
                if (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) {
                    this.jasper.parametros.cpersonausuario = this.mfiltros.cpersona;
                } else {
                    this.jasper.parametros.cpersonausuario = 0;
                }
            }
        }
        else if (this.permitirTodo) {
            if (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) {
                this.jasper.parametros.cpersonausuario = this.mfiltros.cpersona;
            } else {
                this.jasper.parametros.cpersonausuario = 0;
            }
            if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
                this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
                this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.mcampos.sucinicio);
            }
            else {
                this.jasper.parametros.csucursalope = 0;
            }
            if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
                this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
            } else {
                this.jasper.parametros.cagenciaope = 0
            }
        }
        else if (this.permitirAgencia) {
            if (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) {
                this.jasper.parametros.cpersonausuario = this.mfiltros.cpersona;
            } else {
                this.jasper.parametros.cpersonausuario = 0;
            }
            this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.appService.dtoServicios.mradicacion.csucursal);
            this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
        } else {
            this.jasper.parametros.cpersonausuario = this.appService.dtoServicios.mradicacion['cp'];
            this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
            this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;;
        }

        if (this.registro.ctipoproducto === undefined) {
            this.jasper.parametros.ctipoproducto = 0;
            this.jasper.parametros.cproducto = 0;
        } else {
            this.jasper.parametros.ctipoproducto = !this.estaVacio(this.registro.ctipoproducto.ctipoprod) ? this.registro.ctipoproducto.ctipoprod : 0;
            this.jasper.parametros.cproducto = !this.estaVacio(this.registro.ctipoproducto.cprod) ? this.registro.ctipoproducto.cprod : 0;
        }

        this.jasper.generaReporteCore();
    }
    private obtenerNombresucursal(csucursal: number): string {
        let nombresucursal = "";
        this.lsucursales.forEach(sucursal => {
            if (sucursal.value == csucursal) {
                nombresucursal = sucursal.label;
            }
        });
        return nombresucursal;
    }

    cambiarTipoProducto(ctipoproducto: number) {
        this.registro.ctipoproducto = ctipoproducto;
    }

    actualizarMaxDate() {
        if (this.mfiltros.finicio) {
            const fechaDesde = new Date(this.mfiltros.finicio);
            const fechaHasta = new Date(fechaDesde);
            fechaHasta.setMonth(fechaHasta.getMonth() + 1); // Añadir un mes a la fecha seleccionada
            this.maxDateHasta = fechaHasta;
        }
    }
}
