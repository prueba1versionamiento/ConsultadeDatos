import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-casas-canales',
    templateUrl: 'casasCanales.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class CasasCanalesComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CASASXCANALES', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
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

        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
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

        super.consultar();
    }

    public descargarReporte(): void {

        this.jasper.encerar();
        this.jasper.nombreReporteJasper = '5/reporteboletosxcanales.jasper';
        this.jasper.nombreArchivo = 'REPORTE BOLETOS DE CANALES';
        //Agregar parametros
        this.jasper.parametros.cusuariodep = this.appService.dtoServicios.mradicacion.cusuario;

        this.jasper.generaReporteCore();
    }
}
