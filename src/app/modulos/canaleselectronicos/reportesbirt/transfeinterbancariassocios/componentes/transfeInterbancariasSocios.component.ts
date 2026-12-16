import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-transfe-interbancarias-soc',
  templateUrl: 'transfeInterbancariasSocios.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovPersonasComponent]
})
export class TransfeInterbancariasSociosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'TRANSFEINTERBANCARIAS', false, false);
    this.componentehijo = this;
  }

  public maxDateValue: Date = new Date();

  ngOnInit() {
    super.init(this.formFiltros);
    this.maxDateValue = this.fechaactual;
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

  }

  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cpersona = reg.registro.cpersona;
      this.mcampos.identificacion = reg.registro.identificacion;
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.nombre = reg.registro.nombre;
      this.actualizarmaxDateValue();
    }
  }

  actualizarmaxDateValue() {
    if (this.mfiltros.cpersona) {
      this.maxDateValue = this.fechaactual;
      return;
    }
    const factualint = this.fechaToInteger(this.fechaactual);
    if (this.mcampos.fdesde) {
      const anio = this.mcampos.fdesde.getFullYear();
      const mes = this.mcampos.fdesde.getMonth() + 1;

      // Día 0 del siguiente mes = último día del mes actual
      this.maxDateValue = new Date(anio, mes, 0);
      const maxDateValueInt = this.fechaToInteger(this.maxDateValue);

      if (factualint <= maxDateValueInt) {
        this.mcampos.fhasta = this.fechaactual;
      } else {
        this.mcampos.fhasta = this.maxDateValue;
      }
    }
  }

  reporteRegistros(): void {
    this.jasper.parametros.codConexion = 'SQL';
    this.jasper.parametros.identificacion = '0';
    if (this.mcampos.identificacion != undefined && this.mcampos.identificacion != null) {
      this.jasper.parametros.identificacion = this.mcampos.identificacion;
    }

    this.jasper.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);
    this.jasper.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);

    this.jasper.nombreReporteJasper = '45/hb_transferenciasexternasordenante.jasper';
    this.jasper.nombreArchivo = 'TRANSFERENCIAS INTERBANCARIAS SOCIOS';
    this.jasper.generaReporteCore();
  }
}
