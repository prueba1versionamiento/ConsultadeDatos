import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-cartera-morosidad',
    templateUrl: 'carteraMorosidad.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class CarteraMorosidadComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lcalificacion: SelectItem[] = [{ label: '...', value: null }];



    //public permitirTodo = false;
    //public permitirAgencia = false;
    public todasLasSucursales = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'SORTEOCASAS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();

        if (this.tran == 162) {
            this.mcampos.sucinicio = this.appService.dtoServicios.mradicacion.csucursal;
            this.mcampos.ageinicio = this.appService.dtoServicios.mradicacion.cagencia;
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





    private fijarFiltrosConsulta() {
    }


    // Inicia CONSULTA *********************
    consultar() {

    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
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
            /*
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
            */
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        let paremetrosReporte = {
            "cagenciaope": this.rqMantenimiento.cagenciaope,
            "csucursalope": this.rqMantenimiento.csucursalope,
            "cusuariodep": this.rqMantenimiento.cusuariodep,
            "nombresucursal": this.rqMantenimiento.mdatos.nombresucursal,
            "nombreusuario": this.rqMantenimiento.mdatos.nombreusuario,
            "calificacion": (this.mfiltros != undefined && this.mfiltros.calificacion != undefined && !this.estaVacio(this.mfiltros.calificacion)) ? this.mfiltros.calificacion : ""
        }
        this.rqMantenimiento.ctransaccioncfdbatch = 4;

        /** esta forma de enviar es para cfdb en la cual se define los poarametros para el reporte y el nombre del reporte a ejecutar */
        this.rqMantenimiento.datos = {
            "parametros": paremetrosReporte,
            "nombrereporte": "CarteraMorosidadCredencial.jasper",
            "tipo": "pdf"

        }
        this.rqMantenimiento.cmodulocfdbatch = 1;
        super.grabar();
    }

    public postCommit(resp: any) {
        if (resp.cod === 'OK') {
            this.jasper.descargarBytes(resp.repotebyte);
        }
    }

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
        if (this.tran == 162) {
            this.lovUsuarios.mdesabilitaFiltros['csucursal'] = true;

            this.mcampos.sucinicio = this.appService.dtoServicios.mradicacion.csucursal;
            this.mcampos.ageinicio = this.appService.dtoServicios.mradicacion.cagencia;
        }
        if (this.mcampos.sucinicio) {
            this.lovUsuarios.mfiltrosigual.csucursal = this.mcampos.sucinicio;
            this.lovUsuarios.consultar();
        } else {
            this.lovUsuarios.mfiltrosigual.csucursal = null;
        }
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
            this.mcampos.cpersona = reg.registro.mdatos.cpersona;
        }
    }

    public actualizarTodasSucursales() {
        this.mcampos.sucinicio = null;
        this.mcampos.ageinicio = null;
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);


        const consultaCalif = super.crearConsulta('TgenCalificacion', 'Y', 't.pk', {}, {});
        consultaCalif.cantidad = 30;
        this.addConsultaCatalogos('CALIFICACION', consultaCalif, this.lcalificacion, super.llenaListaCatalogo, 'pk', null, true);

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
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

    public descargarReporte(): void {

        if (this.tran == 163) {
            this.mcampos.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        }

        if (this.mcampos.sucinicio) {
            this.rqMantenimiento.csucursalope = this.mcampos.sucinicio;
            this.rqMantenimiento.cagenciaope = this.mcampos.ageinicio;
        } else {
            this.rqMantenimiento.csucursalope = 0;
            this.rqMantenimiento.cagenciaope = 0;
        }
        if (this.mcampos.cusuario) {
            this.rqMantenimiento.cusuariodep = this.mcampos.cusuario;
        } else {
            this.rqMantenimiento.cusuariodep = '0';
        }

        if (this.rqMantenimiento.cusuariodep == '0')
            this.rqMantenimiento.mdatos.nombreusuario = "TODOS"
        else {
            this.rqMantenimiento.mdatos.nombreusuario = this.mcampos.npersona;
        }

        if (this.rqMantenimiento.csucursalope == 0)
            this.rqMantenimiento.mdatos.nombresucursal = "TODOS"
        else {
            this.rqMantenimiento.mdatos.nombresucursal = this.obtenerNombresucursal(this.rqMantenimiento.csucursalope);
        }




        this.grabar();
    }
}
