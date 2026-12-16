import { AfterViewInit, Component, OnInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
  selector: 'app-premiopersona',
  templateUrl: 'activacionaemailotp.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, JasperModule]
})
export class activacionaemailotp extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;




  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonas: LovPersonasComponent;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TplaPremio', 'PREMIO', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }
  ngAfterViewInit() {
  }


  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.identificacion = reg.registro.identificacion;

    }
  }

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    //this.lovPersonas.mfiltros.tipodepersona = 'N';
    if (this.tran === 6) {
      this.lovPersonas.mfiltrosesp.csocio = 'is not null';
    }
    this.lovPersonas.showDialog();
  }

  crearNuevo() {
  }

  actualizar() {
    super.actualizar();

  }

  eliminar() {
  }

  cancelar() {
  }

  // Inicia CONSULTA *********************
  consultar() {
    super.consultar();
  }




  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  public grabar(): void {

    if (this.mcampos != undefined && this.mcampos.identificacion != undefined && this.mcampos.identificacion != "") {
      this.rqMantenimiento.identificacion = this.mcampos.identificacion


      super.grabar();
    }
    else {
      this.mostrarMensajeError("SELECCIONE UNA PERSONA")
    }

  }

  validaGrabar() {
    return true;
  }


  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);

  }

  public postCommit(resp: any) {

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }





}
