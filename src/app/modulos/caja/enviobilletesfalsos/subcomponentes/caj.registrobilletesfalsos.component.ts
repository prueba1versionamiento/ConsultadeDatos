import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-registro-billetes-falsos',
  templateUrl: 'caj.registrobilletesfalsos.html',
  standalone: true,
  imports: [SharedModule]
})
export class RegistroBilletesFalsosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  public formulariosSeleccionados: any = [];
  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcajBilletesFalsos', 'BILLETESFALSOS', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.consultar();
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    this.consultar();
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }


  consultar() {
    this.mfiltros.csucursalingreso = this.appService.dtoServicios.mradicacion.csucursal;
    this.mfiltrosesp = {
      't.pk': ` not in (select x.pk.cregistrobf from TcajDocumentosBilletesFalsos x where x.csucursalingreso = ${this.appService.dtoServicios.mradicacion.csucursal} and x.cestatuscdetalle in ('ENA', 'RAO'))`
    }
    this.rqConsulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso', this.mfiltros, this.mfiltrosesp);
    this.rqConsulta.addSubquery('TgenDocumentoSecuencia', 'secuenciactual', 'numeroregistro', 'i.cregistrobf = t.pk');
    this.addConsulta(this.rqConsulta);
    super.consultar();
  }


  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.BILLETESFALSOS !== null && resp.BILLETESFALSOS !== undefined) {
      this.lregistros = [];
      let dataOpt: any[];
      resp.BILLETESFALSOS.forEach(form => {
        let datenumber: number = form.frecepcion;
        let date: Date = new Date(0);
        date.setUTCSeconds(datenumber / 1000);
        form.mdatos.frecepcion = this.fechaToString(date);
      });
      this.lregistros = resp.BILLETESFALSOS;
    }
  }
  grabar(): void {
  }

  public crearDtoMantenimiento() {
  }

  public postCommit(resp: any) {
  }

  crearDetalle(reg: any) {
  }

  limpiarRegistros() {
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
  }

  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.npersonalov = reg.registro.nombre;
      this.mcampos.cpersonalov = reg.registro.cpersona;
    }
  }

  public descargarReporte(): void {

  }
}
