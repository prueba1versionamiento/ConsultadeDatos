import { SelectItem } from 'primeng/api';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';


import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-libreta-entregada',
    templateUrl: 'libretasEntregadas.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent]
})
export class LibretasEntregadasComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('libreta', { static: false })
    public jasperLibreta: JasperComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovusuarios: LovUsuariosComponent;

    @ViewChild(LovOperVistaComponent, { static: false })
    lovOperacion: LovOperVistaComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lSucursales2Original: SelectItem[] = [];
    public llibretas = [];
    public moperacion: any = {};
    public msaldos: any = {};
    public total = 0;
    public ltipocondiciongiro: SelectItem[] = [{ label: '...', value: null }];
    public crolUsuario = "0";
    public todasLasSucursales = true;
    public permitirTodo = false;
    public permitirAgencia = false;
    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'LIBRETASENTREGADAS', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        this.crolUsuario = this.appService.crol;
        this.mfiltros.cusuario = 0;
        super.init(this.formFiltros);
        this.consultarCatalogos();

    }

    // Inicia CONSULTA *********************
    consultar() {
        super.consultar();
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
    }
    // Inicia MANTENIMIENTO *********************
    grabar(): void {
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
    public descargarReporte(): void {
        this.jasperLibreta.encerar();
        this.jasperLibreta.nombreReporteJasper = '5/reportelibretaentregadas.jasper';
        this.jasperLibreta.nombreArchivo = 'REPORTE LIBRETAS ENTREGADAS';
        this.jasperLibreta.parametros.cusuarioreporte = this.mfiltros.cusuario;
        this.jasperLibreta.parametros
        if (typeof this.mcampos.sucinicio === 'undefined' || this.mcampos.sucinicio === 99 || this.todasLasSucursales == true) {
            this.mcampos.sucinicio = 0;
        }
        this.jasperLibreta.parametros.csucursalreporte = this.mcampos.sucinicio;
        if (this.crolUsuario === '7') {
            this.jasperLibreta.parametros.cusuarioreporte = this.appService.dtoServicios.mradicacion.cusuario;
            this.jasperLibreta.parametros.csucursalreporte = this.appService.dtoServicios.mradicacion.csucursal;
        }
        if (this.crolUsuario === '63') {
            this.jasperLibreta.parametros.cusuarioreporte = this.mfiltros.cusuario;
            this.jasperLibreta.parametros.csucursalreporte = this.appService.dtoServicios.mradicacion.csucursal;
        }
        this.jasperLibreta.parametros.finicio = this.fechaToString(this.mfiltros.finicio);
        this.jasperLibreta.parametros.ffin = this.fechaToString(this.mfiltros.ffin);
        this.jasperLibreta.generaReporteCore();
    }

}
