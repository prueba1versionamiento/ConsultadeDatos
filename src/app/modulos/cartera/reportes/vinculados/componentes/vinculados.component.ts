import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';

@Component({
  selector: 'app-vinculados',
  templateUrl: 'vinculados.html',
  standalone: false
})
export class VinculadosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

  @ViewChild('vinculados', { static: false })
  public vinculados: JasperComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'VINCULADOS', false, false);
    this.componentehijo = this;
  }

  ngOnInit(): void {
    super.init(this.formFiltros);
  }
  ngAfterViewInit(): void {
    this.mcampos.fcorte = this.fechaactual;
  }

  crearNuevo() { }
  actualizar() { }
  eliminar() { }
  cancelar() { }
  consultar() { }

  validarFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) { }
  grabar(): void { }
  public postCommit(resp: any) { }

  reporteVinculados(): void {
    this.vinculados.nombreReporteJasper = "7/vinculados.jasper";
    this.vinculados.nombreArchivo = "VINCULADOS-" + this.appService.dtoServicios.mradicacion.fcontable;
    this.vinculados.parametros.fcorte = super.fechaToInteger(this.mcampos.fcorte);
    this.vinculados.generaReporteCore();
  }
}