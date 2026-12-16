import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { LovCuentasFitComponent } from '../../daquilema/lov/cuentasfit/componentes/lov.cuentasFit.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-desembolso-caja-fit',
  templateUrl: '_desembolsoCajaFit.html',
  standalone: true,
  imports: [SharedModule],
})
export class DesembolsoCajaFitComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;



  public caja = 0;
  constructor(router: Router, appService: AppService) {
    //super(router, appService, 'TcarOperacionDesembolsoCaja', 'CAJA', false, true);
    super(router, appService, 'TcarOperacionDebitos', 'OPERDEBITOS', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.coperacion = this.mfiltrosigual.pk_coperacion;
    this.registro.tipo = 'E';
  }

  actualizar() {
    super.actualizar();
    this.sumar();
  }

  eliminar() {
    super.eliminar();
    this.sumar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {

    super.consultar();
  }

  public crearDtoConsulta(coperacion: any): Consulta {
    this.fijarFiltrosConsulta(coperacion);
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta(coperacion: any) {
    this.mfiltrosigual.pk_coperacion = coperacion;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (!this.estaVacio(resp.OPERDEBITOS)) {
      //this.lregistros = resp.
    }
    this.lregistros = resp.OPERDEBITOS;
    console.log('Registros', this.lregistros);
    super.postQueryEntityBean(resp);
    this.sumar();
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }


  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }



  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpersona = reg.registro.cpersona;
      this.registro.identificacion = reg.registro.identificacion;
      this.registro.beneficiario = reg.registro.nombre;
    }
  }



  sumar() {
    this.caja = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        if (reg.valor !== undefined && reg.valor !== null) {
          this.caja = this.caja + reg.valor;
        }
      }
    }
  }

}
