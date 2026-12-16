import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-sorteo-cumplimiento-promotores',
    templateUrl: 'sorteoCumplimientoPromotores.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class SorteoCumplimientoPromotoresComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lcodsorteo: SelectItem[] = [{ label: '...', value: null }];

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'SORTEOCUMPLIMIENTOPROMOTORES', false, false);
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

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consSorteo = super.crearConsulta('TvisSorteo', 'Y', 't.nombre', {}, {});
        consSorteo.cantidad = 20;
        this.addConsultaCatalogos('SORTEO', consSorteo, this.lcodsorteo, super.llenaListaCatalogo, 'pk.csorteo');

        this.ejecutarConsultaCatalogos();
    }

    public descargarReporte(): void {

        this.jasper.encerar();
        if (this.mcampos.sorteo != undefined && this.mcampos.sorteo != "") {
            if (this.mfiltros.messeleccionado != undefined && this.mfiltros.messeleccionado != "") {
                if (this.mcampos.sorteo == 1)
                    this.jasper.nombreReporteJasper = '5/sorteocumplimientopromotores.jasper';
                else
                    this.jasper.nombreReporteJasper = '5/sorteocumplimientopromotores2023.jasper';
                this.jasper.nombreArchivo = 'SORTEO CUMPLIMIENTO PROMOTORES';
                //Agregar parametros
                const ffin = this.mfiltros.messeleccionado;
                const lastDay = new Date(ffin.getFullYear(), ffin.getMonth() + 1, 0);

                var cadena = this.fechaToInteger(lastDay).toString();
                var periodo = parseInt(cadena.substring(0, 6));

                this.jasper.parametros.csorteo = this.mcampos.sorteo;
                this.jasper.parametros.aaamm = periodo;
                this.jasper.generaReporteCore();
            } else {
                this.mostrarMensajeError("SELECCIONE UN MES DEL SORTEO")
            }
        } else {
            this.mostrarMensajeError("SELECCIONE UN SORTEO")
        }
    }
}
