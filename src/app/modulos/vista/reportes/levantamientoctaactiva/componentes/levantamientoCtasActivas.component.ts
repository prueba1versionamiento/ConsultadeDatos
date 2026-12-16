import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-lev-ctas',
    templateUrl: 'levantamientoCtasActivas.html',
    standalone: true,
    imports: [SharedModule, LovUsuariosComponent, JasperModule]
})
export class LevantamientoCtasActivasComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    public dpfBloqueado = false;
    public cusuario: string;
    public nombre: string;
    public todos: boolean;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'LEVANTAMIENTOCTASACTIVAS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        if (this.tran === 611) {
            this.dpfBloqueado = true;
        }
        this.cusuario = '';
        this.nombre = '';
        this.todos = false;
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

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        this.lovUsuarios.mostrarSucursal = true;
        this.lovUsuarios.mdesabilitaFiltros['csucursal'] = true;
        this.lovUsuarios.mfiltrosigual.estatuscusuariocdetalle = 'ACT';
        this.lovUsuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.lovUsuarios.consultar();
        this.lovUsuarios.showDialog();
    }
    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }
    consultarCatalogos(): void {
    }

    public activarBusquedaUsuario() {
        if (this.todos) {
            this.mcampos.npersona = '';
            this.cusuario = '';
        }
    }

    public descargarReporte(): void {
        this.jasper.encerar();
        this.jasper.nombreReporteJasper = '5/levantamientocuentasactivas.jasper';
        this.jasper.nombreArchivo = 'LEVANTAMIENTO_CTAS_ACTIVAS';
        //Agregar parametros
        if (this.cusuario === undefined || this.cusuario.trim().length <= 0) {
            this.jasper.parametros.cusuarioreporte = '-';
        } else {
            this.jasper.parametros.cusuarioreporte = this.cusuario;
        }
        this.jasper.parametros.cpersonausuario = this.appService.dtoServicios.mradicacion['cp'] + '|long';
        this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
        this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;

        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasper.generaReporteCore();
    }
}
