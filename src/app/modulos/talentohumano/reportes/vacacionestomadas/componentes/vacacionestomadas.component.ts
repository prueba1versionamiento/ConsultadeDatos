import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
@Component({
    selector: 'app-vacaciones-tomadas',
    templateUrl: 'vacacionestomadas.html',
    standalone: true,
    imports: [SharedModule, JasperModule],

})
export class VacacionesTomadasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('vacacionestomadas', { static: false })
    public vacacionestomadas: JasperComponent;

    public todasLasSucursales: boolean = false;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'VACACIONESTOMADAS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    consultar() {

    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    public postQuery(resp: any) {
    }

    grabar(): void {
        // No tiene grabar.
    }

    public postCommit(resp: any) {
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, false);

        super.ejecutarConsultaCatalogos();
    }

    public descargarReporteVacaciones(): void {
        this.vacacionestomadas.encerar();
        this.vacacionestomadas.nombreReporteJasper = '14/vacacionestomadas.jasper';
        this.vacacionestomadas.nombreArchivo = 'VACACIONESTOMADAS';

        //Agregar parametros
        this.vacacionestomadas.parametros.finicio = this.fechaToInteger(this.mcampos.fdesde);
        this.vacacionestomadas.parametros.ffin = this.fechaToInteger(this.mcampos.fhasta);
        if (this.todasLasSucursales) {
            this.vacacionestomadas.parametros.csucursalope = 0;
        } else {
            this.vacacionestomadas.parametros.csucursalope = this.mcampos.sucursal;
        }
        this.vacacionestomadas.generaReporteCore();
    }


}
