import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-posicion-cajero',
    templateUrl: 'posicionCajero.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class PosicionCajeroComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('cajero', { static: false })
    public jasper: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lSucursalesOriginal: SelectItem[] = [];
    public lSucursales2Original: SelectItem[] = [];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public todasLasSucursales = true;
    public permitirTodo = false;
    public permitirAgencia = false;

    public lventanillacompleto: any[] = [];
    public lventanilla: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'POSCAJERO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        if (this.tran == 700) {
            this.mcampos.cventanillaextension = null;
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

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == 'OK') {
            if (this.tran === 700 || this.tran === 717 || this.tran === 702) {
                this.permitirTodo = true;
            } else if (this.tran === 718 || this.tran === 719 || this.tran === 723) {
                this.permitirAgencia = true;
            }

            /*if (typeof (resp.REPORTEPERMITIRAGENCIA) != "undefined") {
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
            }*/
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
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.cpersona = reg.registro.mdatos.cpersona;
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;

            if (this.tran === 700) {
                this.filtrarVentanillaCsucursal(reg.registro.mdatos.csucursal);
            }
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        if (this.tran === 719) {
            const filtros = {
                pk_csucursal: this.appService.dtoServicios.mradicacion.csucursal,
                pk_cagencia: this.appService.dtoServicios.mradicacion.cagencia,
                pk_ccompania: this.appService.dtoServicios.mradicacion.ccompania,
                pk_cventanillaextension: this.appService.dtoServicios.mradicacion['cvent']
            }
            const consultaVentanilla = super.crearConsulta("TgenVentanillaExtension", "Y", "t.nombre", {}, {}, filtros);
            consultaVentanilla.cantidad = 1000;
            this.addConsultaCatalogos("VENTANILLA", consultaVentanilla, this.lventanilla, super.llenaListaCatalogo, 'pk.cventanillaextension', this.componentehijo, null, 'nombre');
        }

        if (this.tran === 700) {
            const consultaVentanilla = super.crearConsulta("TgenVentanillaExtension", "Y", "t.nombre", {}, {}, {});
            consultaVentanilla.cantidad = 1000;
            this.addConsultaCatalogos('VENTANILLA', consultaVentanilla, null, null);
        }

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
        this.mcampos.sucinicio = null;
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

    fijarListaAgencias(csucursal: any) {

        this.lagencias = [];
        this.mcampos.ageinicio = 1;
        this.lagencias.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }

        if (this.tran === 700) {
            this.filtrarVentanillaCsucursal(csucursal);
        }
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

    public descargarReporte(): void {
        if (this.tran === 702) {
            this.jasper.nombreReporteJasper = '4/posicionbovedahistorial.jasper';
            this.jasper.nombreArchivo = 'HISTORIAL BOVEDA';
        } else if (this.tran === 717 || this.tran === 718 || this.tran === 723) {
            this.jasper.nombreReporteJasper = '4/posicioncajeroatm.jasper';
            this.jasper.nombreArchivo = 'POSICION_CAJERO_ATM';
        } else if (this.tran === 700 || this.tran == 719) {
            this.jasper.nombreReporteJasper = '4/posicioncajero.jasper';
            this.jasper.nombreArchivo = 'POSICION_CAJERO';
        }

        //Agregar parametros

        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);

        if (!this.todasLasSucursales) {

            if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
                this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
            }
            if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
                this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
            }
            if (this.mfiltros.cpersona != undefined && this.mfiltros.cpersona != null) {
                this.jasper.parametros.cpersonausuario = this.mfiltros.cpersona + "|long";
            } else {
                this.jasper.parametros.cpersonausuario = this.appService.dtoServicios.mradicacion['cp'] + '|long'
            }

            if (this.mcampos.cusuario != undefined && this.mcampos.cusuario != null) {
                this.jasper.parametros.cusuarioope = this.mcampos.cusuario + "|int";
            } else {
                this.jasper.parametros.cusuarioope = 0;
            }

        }
        else if (this.permitirTodo) {
            if (this.mfiltros.cpersona) {
                this.jasper.parametros.cpersonausuario = this.mfiltros.cpersona;
            } else {
                this.jasper.parametros.cpersonausuario = 0;
                this.jasper.parametros.cusuariocajero = 0;
            }
            if (this.mcampos.cusuario) {
                this.jasper.parametros.cusuarioope = this.mcampos.cusuario + '|int';
            } else {
                this.jasper.parametros.cusuarioope = 0;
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
            this.jasper.parametros.cpersonausuario = 0;
            this.jasper.parametros.cusuariocajero = 0;
            this.jasper.parametros.cusuarioope = 0;
            this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.appService.dtoServicios.mradicacion.csucursal);
            this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;

        } else {
            this.jasper.parametros.cpersonausuario = this.appService.dtoServicios.mradicacion['cp'];
            this.jasper.parametros.cusuarioope = this.appService.dtoServicios.mradicacion['cu'] + '|int';
            this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.appService.dtoServicios.mradicacion.csucursal);
            this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
        }
        if (this.tran === 723) {
            this.jasper.parametros.cusuarioope = this.appService.dtoServicios.mradicacion['cu'] + '|int';
        }

        if (this.tran == 719) {
            this.jasper.parametros.cventanilla = this.mcampos.cventanillaextension;
        }

        if (this.tran == 700) {
            if (this.todasLasSucursales) {
                this.jasper.parametros.cventanilla = 0;
            } else {
                this.jasper.parametros.cventanilla = this.estaVacio(this.mcampos.cventanillaextension) ? 0 : this.mcampos.cventanillaextension;
            }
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

    postQueryCatalogos(resp) {
        if (this.tran === 700) {
            this.lventanillacompleto = [];

            if (!this.estaVacio(resp.VENTANILLA)) {
                this.lventanillacompleto = resp.VENTANILLA
            }
        }
    }

    filtrarVentanillaCsucursal(csucursal: number) {
        this.lventanilla = [{ label: '...', value: null }, ...this.lventanillacompleto
            .filter(src => src.pk.csucursal === csucursal)
            .map(v => ({
                label: v.nombre,
                value: v.pk.cventanillaextension
            }))
        ];
    }

}
