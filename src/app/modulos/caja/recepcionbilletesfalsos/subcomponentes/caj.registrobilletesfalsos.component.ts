import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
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

  public lformulariosRecibidos: any = [];
  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcajDocumentosBilletesFalsos', 'BILLETESFALSOS', false, true);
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
    if (!this.estaVacio(this.mcampos.finicio)) {
      if (!this.estaVacio(this.mcampos.ffin)) {
        this.mfiltrosesp = {
          't.frecepcion ': `between ${this.fechaToInteger(this.mcampos.finicio)} and ${this.fechaToInteger(this.mcampos.ffin)}`
        }
      } else {
        this.mostrarMensajeError('DEBE INGRESAR UNA FECHA FIN');
      }
    }

    this.mfiltros.cestatuscdetalle = 'RAO';
    this.mfiltros.cusuariorecibe = this.appService.dtoServicios.mradicacion.cusuario;
    this.rqConsulta = this.crearConsulta(this.entityBean, 'Y', 't.pk.cregistrobf', this.mfiltros, this.mfiltrosesp);
    this.rqConsulta.addSubquery('TcajBilletesFalsos', 'nombreinstitucionfinanciera', 'institucion', 'i.pk = t.pk.cregistrobf');
    this.rqConsulta.addSubquery('TcajBilletesFalsos', 'lugarrecepcion', 'lugarrecepcion', 'i.pk = t.pk.cregistrobf');
    this.rqConsulta.cantidad = 10;
    this.addConsultaPorAlias('RECIBIDOSBF', this.rqConsulta);
    super.consultar();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.lregistros = [];
    if (!this.estaVacio(resp.RECIBIDOSBF)) {
      this.lregistros = resp.RECIBIDOSBF;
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

  gestionFechas() {
    this.mcampos.ffin = null;
  }
}
